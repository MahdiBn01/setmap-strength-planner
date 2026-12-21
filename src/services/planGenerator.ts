import { EXERCISES, isAllowed } from "@/data/exercises";
import type {
  DayKind,
  Exercise,
  ExperienceLevel,
  Gender,
  Goal,
  Muscle,
  Plan,
  PlanDay,
  PlanExercise,
  Profile,
} from "@/lib/types";

/**
 * Rule-based, evidence-informed plan generator.
 *
 * The public surface is deliberately small and returns plain JSON (the `Plan`
 * type) so this implementation can be swapped for a live AI API later: a
 * server function implementing the same `PlanGenerator` interface and
 * returning the same shape needs no changes anywhere else in the app.
 */

export interface PlanGeneratorInput {
  profile: Profile;
  /** Deterministic output for the same input when provided (useful for tests/AI prompts). */
  now?: Date;
}

export interface PlanGenerator {
  generate(input: PlanGeneratorInput): Plan;
}

type Slot = { muscle: Muscle; sub?: Exercise["sub"] };

const C: Slot = { muscle: "chest" };
const B: Slot = { muscle: "back" };
const L: Slot = { muscle: "legs" };
const S: Slot = { muscle: "shoulders" };
const REAR: Slot = { muscle: "shoulders", sub: "rear" };
const BI: Slot = { muscle: "arms", sub: "biceps" };
const TRI: Slot = { muscle: "arms", sub: "triceps" };
const CORE: Slot = { muscle: "core" };

/** Ordered by priority: a shorter session takes the first slots. */
const SLOTS: Record<DayKind, Slot[]> = {
  full: [L, C, B, S, CORE, BI, TRI, L, B, C],
  upper: [C, B, S, B, C, BI, TRI, REAR, CORE],
  lower: [L, L, L, CORE, L, CORE, L, CORE, L],
  push: [C, S, C, TRI, S, TRI, C, CORE, CORE],
  pull: [B, B, BI, B, REAR, BI, CORE, B, CORE],
  legs: [L, L, L, CORE, L, CORE, L, CORE, L],
};

export type SplitName = "full-body" | "upper-lower" | "ppl" | "ppl-upper-lower";

/** Evidence-based split selection: frequency of each muscle stays 1–2× per week. */
const SPLITS: Record<number, { splitName: SplitName; kinds: DayKind[] }> = {
  2: { splitName: "full-body", kinds: ["full", "full"] },
  3: { splitName: "full-body", kinds: ["full", "full", "full"] },
  4: { splitName: "upper-lower", kinds: ["upper", "lower", "upper", "lower"] },
  5: {
    splitName: "ppl-upper-lower",
    kinds: ["push", "pull", "legs", "upper", "lower"],
  },
  6: {
    splitName: "ppl",
    kinds: ["push", "pull", "legs", "push", "pull", "legs"],
  },
};

/** Training weekdays, 0 = Saturday. */
const WEEKDAYS: Record<number, number[]> = {
  2: [0, 3],
  3: [0, 2, 4],
  4: [0, 1, 3, 4],
  5: [0, 1, 2, 4, 5],
  6: [0, 1, 2, 3, 4, 5],
};

export const EXERCISES_PER_SESSION: Record<Profile["duration"], number> = {
  30: 4,
  45: 5,
  60: 6,
  90: 8,
};

interface Prescription {
  sets: number;
  reps: number;
  restSeconds: number;
}

/**
 * Per-goal baselines from hypertrophy/strength research:
 * compounds 6–10 reps at heavier loads, isolations 10–15, with rest long
 * enough to keep load on the next set (compounds ~2 min, isolations ~1 min).
 */
const GOAL_PRESCRIPTION: Record<Goal, { compound: Prescription; isolation: Prescription }> = {
  muscle: {
    compound: { sets: 4, reps: 8, restSeconds: 120 },
    isolation: { sets: 3, reps: 12, restSeconds: 60 },
  },
  strength: {
    compound: { sets: 5, reps: 5, restSeconds: 180 },
    isolation: { sets: 3, reps: 8, restSeconds: 90 },
  },
  fatloss: {
    compound: { sets: 3, reps: 12, restSeconds: 60 },
    isolation: { sets: 3, reps: 15, restSeconds: 45 },
  },
  fitness: {
    compound: { sets: 3, reps: 10, restSeconds: 90 },
    isolation: { sets: 3, reps: 12, restSeconds: 60 },
  },
};

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/**
 * Adjusts the goal baseline by experience, gender and equipment:
 * - beginners start lighter (fewer sets, shorter rests, they recover fast at low loads);
 * - advanced lifters add a working set on compounds and rest longer for strength;
 * - women get slightly shorter rests and one extra lower-body set (better relative
 *   lower-body endurance in the literature);
 * - without a barbell, "heavy" strength work becomes harder to load, so rep
 *   targets drift into the hypertrophy range.
 */
function prescription(exercise: Exercise, profile: Profile): Prescription {
  const { goal, equipment } = profile;
  const experience: ExperienceLevel = profile.personal?.experience ?? "intermediate";
  const gender: Gender | undefined = profile.personal?.gender;

  if (exercise.timed) {
    return { sets: 3, reps: goal === "strength" ? 45 : 30, restSeconds: 60 };
  }

  const base = exercise.compound
    ? GOAL_PRESCRIPTION[goal].compound
    : GOAL_PRESCRIPTION[goal].isolation;
  let { sets, reps, restSeconds } = base;

  if (goal === "strength" && exercise.compound && equipment !== "gym") {
    reps = 10;
    restSeconds = 120;
  }

  if (experience === "beginner") {
    sets = Math.min(sets, 3);
    restSeconds -= 15;
  } else if (experience === "advanced" && exercise.compound) {
    sets = Math.min(sets + 1, 5);
    if (goal === "strength") restSeconds += 15;
  }

  if (gender === "female") {
    restSeconds -= 15;
    if (exercise.muscle === "legs") sets = Math.min(sets + 1, 5);
  }

  if (profile.duration === 30) sets = Math.min(sets, 3);

  return { sets, reps, restSeconds: clamp(restSeconds, 30, 240) };
}

export function generatePlan(profile: Profile, now: Date = new Date()): Plan {
  const days = clamp(Math.round(profile.daysPerWeek), 2, 6);
  const { splitName, kinds } = SPLITS[days];
  const weekdays = WEEKDAYS[days] ?? [];
  const pool = EXERCISES.filter((e) => isAllowed(e, profile.equipment));
  const target = EXERCISES_PER_SESSION[profile.duration];
  const seenKinds = new Map<DayKind, number>();

  const planDays: PlanDay[] = kinds.map((kind, index) => {
    // Repeated day types rotate their picks so the week has variety.
    const rotation = seenKinds.get(kind) ?? (kind === "full" ? index : 0);
    seenKinds.set(kind, rotation + 1);
    const used = new Set<string>();
    const exercises: PlanExercise[] = [];

    for (const slot of SLOTS[kind]) {
      if (exercises.length >= target) break;
      const free = pool.filter((e) => e.muscle === slot.muscle && !used.has(e.id));
      const exact = free.filter((e) => (slot.sub ? e.sub === slot.sub : e.sub !== "rear"));
      const candidates = (exact.length > 0 ? exact : free).sort(
        (a, b) => Number(b.compound) - Number(a.compound),
      );
      const pick = candidates[rotation % Math.max(1, candidates.length)];
      if (!pick) continue;
      used.add(pick.id);
      exercises.push({ exerciseId: pick.id, ...prescription(pick, profile) });
    }

    return { id: `day-${index + 1}`, weekday: weekdays[index] ?? index, kind, exercises };
  });

  return {
    createdAt: now.toISOString(),
    profile: { ...profile, daysPerWeek: days },
    splitName,
    days: planDays,
  };
}

/** Default implementation, swappable for an AI-backed one behind the same interface. */
export const ruleBasedGenerator: PlanGenerator = {
  generate: ({ profile, now }) => generatePlan(profile, now),
};
