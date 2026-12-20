/** Local, offline settings (expo-sqlite/kv-store). Nothing else is stored: no progress, no scores. */
import Storage from 'expo-sqlite/kv-store';
import { useSyncExternalStore } from 'react';

export type Settings = {
  music: boolean;
  /** Edyta reads the riddles aloud (only used in languages with voice: pl, en). */
  edytaReads: boolean;
  /** Parent mode: scenes are only for free tapping, no riddles. */
  freeMode: boolean;
  /** Last chosen play mode (riddle type); free play is `freeMode`. */
  mode: 'spy' | 'where' | 'count' | 'hidden' | 'swap';
  tutorialSeen: boolean;
  lang: string | null;
};

const KEY = 'widzewidze.settings.v1';
const DEFAULTS: Settings = { music: true, edytaReads: true, freeMode: false, mode: 'spy', tutorialSeen: false, lang: null };

let state: Settings | null = null;
const listeners = new Set<() => void>();

function get(): Settings {
  if (state === null) {
    try {
      const raw = Storage.getItemSync(KEY);
      state = { ...DEFAULTS, ...(raw ? (JSON.parse(raw) as Partial<Settings>) : {}) };
    } catch {
      state = DEFAULTS;
    }
  }
  return state;
}

export const settingsStore = {
  get,
  subscribe(l: () => void) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
};

export function updateSettings(patch: Partial<Settings>) {
  state = { ...get(), ...patch };
  try {
    Storage.setItemSync(KEY, JSON.stringify(state));
  } catch {
    // a storage failure must never break play
  }
  listeners.forEach((l) => l());
}

export const useSettings = (): Settings => useSyncExternalStore(settingsStore.subscribe, get, get);
