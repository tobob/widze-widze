/**
 * Language layer. The language follows the device (anything unsupported = English) until a grown-up picks one in the
 * grown-ups' area; only that pick is saved. Texts: strings.json (built by `npm run build-i18n`), flat keys.
 * Children never need to read: texts are for the riddle bubble (read by the parent) and the grown-ups' area.
 */
import { getLocales } from 'expo-localization';
import { useSyncExternalStore } from 'react';
import { AppState } from 'react-native';

import { settingsStore, updateSettings } from '@/storage/store';
import { resolveLang } from './resolve';
import STRINGS from './strings.json';

export const LANGS = ['pl', 'en', 'de', 'fr', 'it', 'es', 'pt', 'nl', 'sv', 'tr', 'ja', 'zh', 'uk', 'cs', 'sk', 'ro', 'hu'] as const;
export type Lang = (typeof LANGS)[number];
/** Languages in which Edyta reads aloud (recordings exist or are planned). Everywhere else: speech bubble only. */
export const VOICE_LANGS: readonly Lang[] = ['pl', 'en'];

const table = STRINGS as Record<string, Record<string, string>>;
function detect(picked: string | null): Lang {
  let device: (string | null)[] = [];
  try {
    device = getLocales().map((l) => l.languageCode);
  } catch {
    // fall back to English
  }
  return resolveLang(LANGS, picked, device);
}

// only a language picked in the app is saved; otherwise the game follows the phone (also after it changes)
let current: Lang = detect(settingsStore.get().langPick);

const listeners = new Set<() => void>();
export const getLang = (): Lang => current;
export const hasVoice = (lang: Lang = current) => VOICE_LANGS.includes(lang);

export function setLanguage(lang: Lang) {
  updateSettings({ langPick: lang });
  show(lang);
}

function show(lang: Lang) {
  if (lang === current) return;
  current = lang;
  listeners.forEach((l) => l());
}

// Android keeps the app alive while the phone's language is changed
AppState.addEventListener('change', (s) => {
  if (s === 'active') show(detect(settingsStore.get().langPick));
});

export function useLang(): Lang {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    getLang,
    getLang,
  );
}

/** Text for `key` in `lang` (default: current); falls back to English, then to the key. */
export const tr = (key: string, lang: Lang = current): string => table[lang]?.[key] ?? table.en[key] ?? key;
/** Same, with `{x}`-style slots filled. */
export const trf = (key: string, vars: Record<string, string>, lang: Lang = current) =>
  tr(key, lang).replace(/\{([a-z]+)\}/g, (m, k: string) => vars[k] ?? m);

/** Hook: returns `t(key)` bound to the current language and redraws when it changes. */
export function useT() {
  const lang = useLang();
  return { lang, t: (key: string) => tr(key, lang), tf: (key: string, v: Record<string, string>) => trf(key, v, lang) };
}

export const languageName = (code: Lang) => table[code]['lang.name'];
export const numberWord = (n: number) => tr(`num.${n}`);

/** The riddle text in the speech bubble for a prompt id like `colour.red`. */
export function promptText(kind: string, key: string, lang: Lang = current): string {
  return trf(`frame.${kind}`, { x: tr(`${kind}.${key}`, lang) }, lang);
}

/** Name of a Pastelki item (from the library, 17 languages), e.g. `cow` -> "krowa". */
export function itemName(names: Record<string, string> | undefined, lang: Lang = current): string {
  const n = names?.[lang] ?? names?.en ?? '';
  return n ? n.charAt(0).toLocaleUpperCase(lang === 'tr' ? 'tr' : undefined) + n.slice(1) : '';
}
