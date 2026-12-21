export type Muscle = "chest" | "back" | "legs" | "shoulders" | "arms" | "core";
export type EquipmentType = "barbell" | "dumbbell" | "machine" | "cable" | "bodyweight";
export type Goal = "muscle" | "strength" | "fatloss" | "fitness";
export type EquipmentSetting = "gym" | "home" | "bodyweight";
export type Duration = 30 | 45 | 60 | 90;
export type DayKind = "full" | "upper" | "lower" | "push" | "pull" | "legs";
export type Gender = "male" | "female";
/** مبتدی / متوسط / حرفه‌ای. */
export type ExperienceLevel = "beginner" | "intermediate" | "advanced";

export interface Exercise {
  id: string;
  name: { fa: string; en: string };
  muscle: Muscle;
  /** Finer target inside the muscle group, used to pick closer swaps. */
  sub?: "biceps" | "triceps" | "rear";
  equipment: EquipmentType;
  compound: boolean;
  /** Held for time instead of counted in reps. */
  timed?: boolean;
  tips: { fa: string[] };
}

export interface Profile {
  goal: Goal;
  daysPerWeek: number;
  duration: Duration;
  equipment: EquipmentSetting;
  /** Onboarding answers. Optional so stored plans from before onboarding stay valid. */
  personal?: PersonalInfo;
}

/** Collected by onboarding, edited later in the profile tab. */
export interface PersonalInfo {
  gender: Gender;
  age: number;
  heightCm: number;
  weightKg: number;
  experience: ExperienceLevel;
}

export interface PlanExercise {
  exerciseId: string;
  sets: number;
  reps: number;
  /** Seconds to rest between sets of this exercise. */
  restSeconds: number;
}

export interface PlanDay {
  id: string;
  /** 0 = Saturday … 6 = Friday (Persian week). */
  weekday: number;
  kind: DayKind;
  exercises: PlanExercise[];
}

export interface Plan {
  createdAt: string;
  profile: Profile;
  /** Splits style used for this plan, e.g. "upper-lower". */
  splitName: string;
  days: PlanDay[];
}

export interface SetEntry {
  weight: string;
  reps: string;
  done: boolean;
}

export interface SessionExercise {
  exerciseId: string;
  targetReps: number;
  /** Seconds to rest between sets, from the plan's prescription. */
  restSeconds: number;
  sets: SetEntry[];
}

export interface Session {
  id: string;
  planDayId: string;
  kind: DayKind;
  startedAt: string;
  exercises: SessionExercise[];
}

export interface WorkoutLog extends Session {
  finishedAt: string;
}
