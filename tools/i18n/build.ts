/**
 * Builds src/i18n/strings.json (17 languages, flat keys) from:
 *   source.pl.json / source.en.json   handwritten (Polish + English)
 *   data/<code>.json                  the other 15, translated on Jacek by translate.py, reviewed by Claude
 *   shared.json                       gate, link and settings strings reused from Pasujki (already translated in all 17)
 * Run: npm run build-i18n
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const H = __dirname;
const rd = (f: string) => JSON.parse(readFileSync(join(H, f), 'utf8'));
const LANGS = ['pl', 'en', 'de', 'fr', 'it', 'es', 'pt', 'nl', 'sv', 'tr', 'ja', 'zh', 'uk', 'cs', 'sk', 'ro', 'hu'];
const shared = rd('shared.json');
/** The game's name is the local version of "I spy" (not a literal translation). */
const TITLES: Record<string, string> = {
  pl: 'Widzę, widzę', en: 'I Spy', de: 'Ich sehe was', fr: 'Je vois, je vois', it: 'Vedo, vedo', es: 'Veo, veo', pt: 'Eu vejo, eu vejo',
  nl: 'Ik zie, ik zie', sv: 'Jag ser, jag ser', tr: 'Gözüm bir şey görüyor', ja: 'なにが見えるかな', zh: '我看见了', uk: 'Бачу, бачу',
  cs: 'Vidím, vidím', sk: 'Vidím, vidím', ro: 'Văd, văd', hu: 'Látok, látok',
};
const out: Record<string, Record<string, string>> = {};
for (const code of LANGS) {
  let own;
  try {
    own = code === 'pl' || code === 'en' ? rd(`source.${code}.json`) : rd(`data/${code}.json`);
  } catch {
    console.warn('missing translation, using English for', code);
    own = rd('source.en.json');
  }
  const sh = shared[code];
  const { numbers, name, ...rest } = sh;
  out[code] = { ...own, ...rest, 'lang.name': name, title: TITLES[code] };
  numbers.forEach((n: string, i: number) => (out[code][`num.${i}`] = n));
}
writeFileSync(join(H, '../../src/i18n/strings.json'), JSON.stringify(out, null, 1) + '\n');
console.log('wrote src/i18n/strings.json', LANGS.length, 'languages');
