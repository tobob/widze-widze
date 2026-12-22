/** Local, offline settings (expo-sqlite/kv-store). Only on this device: no scores; the walk list (the five things to spot) is kept until a grown-up picks new ones. */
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
  /** Grown-ups can open every scene, also the ones still being built, to look around. */
  unlockAll: boolean;
  /** Scenes whose round the child has played to the end (only used to open the next scene; never shown as a score). */
  done: string[];
  /** Things the child has found (tapped) in scenes: only used by the quiet Album. */
  found: string[];
  /** "A walk": the five things being looked for and which are ticked; kept until a grown-up taps "pick new things". */
  walk: { ids: string[]; seen: string[] } | null;
  tutorialSeen: boolean;
  /** Grown-ups' "battery saver": `auto` lets the device decide, `lite` forces the simpler dressing. */
  perfMode: 'auto' | 'lite';
  /** Set by the frame guard or a memory warning, remembered for the next starts. */
  autoLite: boolean;
  /** Language picked by a grown-up in the app; null = follow the phone. (Replaces `lang`, which also held the detected one.) */
  langPick: string | null;
};

const KEY = 'widzewidze.settings.v1';
const DEFAULTS: Settings = { music: true, edytaReads: true, freeMode: false, mode: 'spy', unlockAll: false, done: [], found: [], walk: null, tutorialSeen: false, perfMode: 'auto', autoLite: false, langPick: null };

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
