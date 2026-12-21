import { getExercise } from "@/data/exercises";
import { dateKey } from "./format";
import type { PlanDay, Session, SessionExercise, SetEntry, WorkoutLog } from "./types";

export const DEFAULT_REST_SECONDS = 90;

/** Weights from the last time this exercise was logged, by set index. */
function lastWeights(exerciseId: string, logs: WorkoutLog[]): string[] {
  for (const log of logs) {
    const found = log.exercises.find((e) => e.exerciseId === exerciseId);
    if (found) return found.sets.filter((s) => s.done).map((s) => s.weight);
  }
  return [];
}

export function buildSessionExercise(
  exerciseId: string,
  sets: number,
  reps: number,
  logs: WorkoutLog[],
  restSeconds = DEFAULT_REST_SECONDS,
): SessionExercise {
  const previous = lastWeights(exerciseId, logs);
  const bodyweight = getExercise(exerciseId)?.equipment === "bodyweight";
  const entries: SetEntry[] = Array.from({ length: sets }, (_, i) => ({
    weight: bodyweight ? "" : (previous[i] ?? previous.at(-1) ?? ""),
    reps: String(reps),
    done: false,
  }));
  return { exerciseId, targetReps: reps, restSeconds, sets: entries };
}

export function buildSession(day: PlanDay, logs: WorkoutLog[], id: string, now: Date): Session {
  return {
    id,
    planDayId: day.id,
    kind: day.kind,
    startedAt: now.toISOString(),
    exercises: day.exercises.map((e) =>
      buildSessionExercise(e.exerciseId, e.sets, e.reps, logs, e.restSeconds),
    ),
  };
}

export function countDoneSets(session: Session): number {
  return session.exercises.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0);
}

export function countSets(session: Session): number {
  return session.exercises.reduce((n, e) => n + e.sets.length, 0);
}

/**
 * Consecutive calendar days with a finished workout, ending today, or yesterday
 * when today's workout hasn't happened yet.
 */
export function currentStreak(logs: WorkoutLog[], now: Date = new Date()): number {
  const days = new Set(logs.map((l) => dateKey(new Date(l.finishedAt))));
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!days.has(dateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(dateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
