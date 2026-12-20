/**
 * Language layer. The language is taken from the device at the first launch (anything unsupported = English), saved,
 * and changeable in the grown-ups' area. Texts: strings.json (built by `npm run build-i18n`), flat keys.
 * Children never need to read: texts are for the riddle bubble (read by the parent) and the grown-ups' area.
 */
import { getLocales } from 'expo-localization';
import { useSyncExternalStore } from 'react';

import { settingsStore, updateSettings } from '@/storage/store';
import STRINGS from './strings.json';

export const LANGS = ['pl', 'en', 'de', 'fr', 'it', 'es', 'pt', 'nl', 'sv', 'tr', 'ja', 'zh', 'uk', 'cs', 'sk', 'ro', 'hu'] as const;
export type Lang = (typeof LANGS)[number];
/** Languages in which Edyta reads aloud (recordings exist or are planned). Everywhere else: speech bubble only. */
export const VOICE_LANGS: readonly Lang[] = ['pl', 'en'];

const table = STRINGS as Record<string, Record<string, string>>;
const isLang = (x: string | null | undefined): x is Lang => !!x && (LANGS as readonly string[]).includes(x);

function detect(): Lang {
  try {
    for (const l of getLocales()) {
      const code = l.languageCode?.toLowerCase();
      if (isLang(code)) return code;
    }
  } catch {
    // fall back to English
  }
  return 'en';
}

let current: Lang = (() => {
  const saved = settingsStore.get().lang;
  if (isLang(saved)) return saved;
  const lang = detect();
  updateSettings({ lang });
  return lang;
})();

const listeners = new Set<() => void>();
export const getLang = (): Lang => current;
export const hasVoice = (lang: Lang = current) => VOICE_LANGS.includes(lang);

export function setLanguage(lang: Lang) {
  if (lang === current) return;
  current = lang;
  updateSettings({ lang });
  listeners.forEach((l) => l());
}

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
