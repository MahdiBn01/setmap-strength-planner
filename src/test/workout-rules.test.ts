import { describe, expect, it } from "vitest";

import { EXERCISES, MUSCLES, getAlternatives, getExercise } from "@/data/exercises";
import { EXERCISES_PER_SESSION, generatePlan } from "@/lib/plan-generator";
import { currentStreak } from "@/lib/session";
import type { Duration, EquipmentSetting, Profile, WorkoutLog } from "@/lib/types";

const base: Profile = { goal: "muscle", daysPerWeek: 4, duration: 60, equipment: "gym" };

describe("exercise library", () => {
  it("has at least 25 exercises covering every muscle group", () => {
    expect(EXERCISES.length).toBeGreaterThanOrEqual(25);
    for (const muscle of MUSCLES) {
      expect(EXERCISES.some((e) => e.muscle === muscle)).toBe(true);
    }
  });
});

describe("plan generator", () => {
  it.each([2, 3, 4, 5, 6])("builds %i training days on different weekdays", (days) => {
    const plan = generatePlan({ ...base, daysPerWeek: days });
    expect(plan.days).toHaveLength(days);
    expect(new Set(plan.days.map((d) => d.weekday)).size).toBe(days);
  });

  it.each([30, 45, 60, 90] as Duration[])("fits the session length of %i minutes", (duration) => {
    const plan = generatePlan({ ...base, duration });
    for (const day of plan.days) {
      expect(day.exercises).toHaveLength(EXERCISES_PER_SESSION[duration]);
    }
  });

  it.each([
    ["home", ["dumbbell", "bodyweight"]],
    ["bodyweight", ["bodyweight"]],
  ] as [EquipmentSetting, string[]][])("only uses %s equipment", (equipment, allowed) => {
    for (const days of [2, 3, 4, 5, 6]) {
      const plan = generatePlan({ ...base, equipment, daysPerWeek: days, duration: 90 });
      for (const day of plan.days) {
        expect(day.exercises.length).toBeGreaterThanOrEqual(4);
        for (const item of day.exercises) {
          expect(allowed).toContain(getExercise(item.exerciseId)?.equipment);
        }
      }
    }
  });

  it("never repeats an exercise inside one day", () => {
    const plan = generatePlan({ ...base, daysPerWeek: 6, duration: 90 });
    for (const day of plan.days) {
      const ids = day.exercises.map((e) => e.exerciseId);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("uses heavier, shorter sets for strength than for fat loss", () => {
    const strength = generatePlan({ ...base, goal: "strength" }).days[0]?.exercises[0];
    const fatloss = generatePlan({ ...base, goal: "fatloss" }).days[0]?.exercises[0];
    expect(strength?.reps).toBe(5);
    expect(fatloss?.reps).toBe(15);
  });
});

describe("swap alternatives", () => {
  it("offers the same muscle group with the user's equipment, never the exercise itself", () => {
    const options = getAlternatives("bench-press", "home");
    expect(options.length).toBeGreaterThan(0);
    for (const option of options) {
      expect(option.muscle).toBe("chest");
      expect(["dumbbell", "bodyweight"]).toContain(option.equipment);
      expect(option.id).not.toBe("bench-press");
    }
  });

  it("puts the closest match first", () => {
    expect(getAlternatives("barbell-curl", "gym")[0]?.sub).toBe("biceps");
  });
});

describe("streak", () => {
  const log = (y: number, m: number, d: number): WorkoutLog => ({
    id: `${y}-${m}-${d}`,
    planDayId: "day-1",
    kind: "full",
    startedAt: new Date(y, m, d, 10).toISOString(),
    finishedAt: new Date(y, m, d, 11).toISOString(),
    exercises: [],
  });
  const now = new Date(2026, 11, 20, 18);

  it("is zero without workouts", () => {
    expect(currentStreak([], now)).toBe(0);
  });

  it("counts consecutive days ending today", () => {
    expect(currentStreak([log(2026, 11, 20), log(2026, 11, 19), log(2026, 11, 18)], now)).toBe(3);
  });

  it("keeps the streak alive when today's workout hasn't happened yet", () => {
    expect(currentStreak([log(2026, 11, 19), log(2026, 11, 18)], now)).toBe(2);
  });

  it("resets after a missed day", () => {
    expect(currentStreak([log(2026, 11, 18), log(2026, 11, 17)], now)).toBe(0);
  });

  it("counts two workouts on one day once", () => {
    expect(currentStreak([log(2026, 11, 20), log(2026, 11, 20)], now)).toBe(1);
  });
});
