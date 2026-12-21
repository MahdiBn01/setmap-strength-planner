import { useSyncExternalStore } from "react";
import { generatePlan } from "@/services/planGenerator";
import { onboardingActions } from "./onboarding";
import { buildSession, buildSessionExercise, countDoneSets } from "./session";
import type { Plan, Profile, Session, SetEntry, WorkoutLog } from "./types";

const KEY = "setmap:v1";

export interface AppState {
  plan: Plan | null;
  session: Session | null;
  /** Newest first. */
  logs: WorkoutLog[];
}

const EMPTY: AppState = { plan: null, session: null, logs: [] };

let state: AppState = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    state = {
      plan: parsed.plan ?? null,
      session: parsed.session ?? null,
      logs: Array.isArray(parsed.logs) ? parsed.logs : [],
    };
  } catch {
    state = EMPTY;
  }
}

function commit(next: AppState) {
  state = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked: keep working in memory.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  load();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  load();
  return state;
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
}

const noopSubscribe = () => () => {};
/** False on the server and during hydration, true afterwards. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

function updateSession(fn: (session: Session) => Session) {
  if (!state.session) return;
  commit({ ...state, session: fn(state.session) });
}

export const actions = {
  createPlan(profile: Profile) {
    commit({ ...state, plan: generatePlan(profile) });
  },

  startSession(planDayId: string) {
    const day = state.plan?.days.find((d) => d.id === planDayId);
    if (!day) return;
    commit({ ...state, session: buildSession(day, state.logs, crypto.randomUUID(), new Date()) });
  },

  updateSet(exerciseIndex: number, setIndex: number, patch: Partial<SetEntry>) {
    updateSession((session) => ({
      ...session,
      exercises: session.exercises.map((e, i) =>
        i === exerciseIndex
          ? { ...e, sets: e.sets.map((s, j) => (j === setIndex ? { ...s, ...patch } : s)) }
          : e,
      ),
    }));
  },

  addSet(exerciseIndex: number) {
    updateSession((session) => ({
      ...session,
      exercises: session.exercises.map((e, i) => {
        if (i !== exerciseIndex) return e;
        const last = e.sets.at(-1);
        return {
          ...e,
          sets: [
            ...e.sets,
            { weight: last?.weight ?? "", reps: last?.reps ?? String(e.targetReps), done: false },
          ],
        };
      }),
    }));
  },

  removeSet(exerciseIndex: number) {
    updateSession((session) => ({
      ...session,
      exercises: session.exercises.map((e, i) =>
        i === exerciseIndex && e.sets.length > 1 ? { ...e, sets: e.sets.slice(0, -1) } : e,
      ),
    }));
  },

  /** Swaps the exercise in the running session and in the plan, so next week keeps it. */
  swapExercise(exerciseIndex: number, newExerciseId: string) {
    const session = state.session;
    const current = session?.exercises[exerciseIndex];
    if (!session || !current) return;
    const replacement = buildSessionExercise(
      newExerciseId,
      current.sets.length,
      current.targetReps,
      state.logs,
    );
    const plan = state.plan && {
      ...state.plan,
      days: state.plan.days.map((d) =>
        d.id === session.planDayId
          ? {
              ...d,
              exercises: d.exercises.map((e) =>
                e.exerciseId === current.exerciseId
                  ? { ...e, exerciseId: newExerciseId, restSeconds: replacement.restSeconds }
                  : e,
              ),
            }
          : d,
      ),
    };
    commit({
      ...state,
      plan,
      session: {
        ...session,
        exercises: session.exercises.map((e, i) => (i === exerciseIndex ? replacement : e)),
      },
    });
  },

  finishSession(): boolean {
    const session = state.session;
    if (!session || countDoneSets(session) === 0) return false;
    const log: WorkoutLog = { ...session, finishedAt: new Date().toISOString() };
    commit({ ...state, session: null, logs: [log, ...state.logs] });
    return true;
  },

  discardSession() {
    commit({ ...state, session: null });
  },

  resetAll() {
    onboardingActions.reset();
    commit(EMPTY);
  },
};
