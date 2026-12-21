import { useSyncExternalStore } from "react";

import type { PersonalInfo, Profile } from "./types";

const KEY = "setmap:onboarding:v1";

export interface OnboardingState {
  /** Null until the user finished onboarding. */
  personal: PersonalInfo | null;
  /** Last plan settings chosen in the wizard, reused as its defaults. */
  lastPlanProfile: Omit<Profile, "personal"> | null;
  /** Whether the user has seen the full welcome onboarding. */
  completed: boolean;
}

const EMPTY: OnboardingState = { personal: null, lastPlanProfile: null, completed: false };

let state: OnboardingState = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<OnboardingState>;
    state = {
      personal: parsed.personal ?? null,
      lastPlanProfile: parsed.lastPlanProfile ?? null,
      completed: parsed.completed === true,
    };
  } catch {
    state = EMPTY;
  }
}

function commit(next: OnboardingState) {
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

export function useOnboarding(): OnboardingState {
  return useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
}

export const onboardingActions = {
  savePersonal(personal: PersonalInfo) {
    commit({ ...state, personal, completed: true });
  },

  savePlanProfile(profile: Omit<Profile, "personal">) {
    commit({ ...state, lastPlanProfile: profile });
  },

  reset() {
    commit(EMPTY);
  },
};
