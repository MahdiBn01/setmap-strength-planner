import { EXERCISES, isAllowed } from "@/data/exercises";
import type { DayKind, Exercise, Muscle, Plan, PlanDay, PlanExercise, Profile } from "./types";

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

const SPLITS: Record<number, DayKind[]> = {
  2: ["full", "full"],
  3: ["full", "full", "full"],
  4: ["upper", "lower", "upper", "lower"],
  5: ["push", "pull", "legs", "upper", "lower"],
  6: ["push", "pull", "legs", "push", "pull", "legs"],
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

function prescription(exercise: Exercise, profile: Profile): { sets: number; reps: number } {
  if (exercise.timed) return { sets: 3, reps: profile.goal === "strength" ? 45 : 30 };
  let sets: number;
  let reps: number;
  if (profile.goal === "strength") {
    sets = exercise.compound ? 5 : 3;
    reps = exercise.compound ? 5 : 8;
  } else if (profile.goal === "fatloss") {
    sets = 3;
    reps = 15;
  } else {
    sets = exercise.compound ? 4 : 3;
    reps = exercise.compound ? 10 : 12;
  }
  if (profile.duration === 30) sets = Math.min(sets, 3);
  return { sets, reps };
}

export function generatePlan(profile: Profile, now: Date = new Date()): Plan {
  const days = Math.min(6, Math.max(2, Math.round(profile.daysPerWeek)));
  const kinds = SPLITS[days] ?? [];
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

  return { createdAt: now.toISOString(), profile: { ...profile, daysPerWeek: days }, days: planDays };
}
