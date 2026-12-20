/** Prints the voice clips Edyta needs in Polish and English (ids = file names assets/voice/<lang>/<id>.m4a). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { LIBRARY } from '../src/art/library/svgs';
import { ITEMS } from '../src/game/items';
import { SCENES } from '../src/game/scenes';

const S: Record<string, Record<string, string>> = JSON.parse(readFileSync(join(__dirname, '../src/i18n/strings.json'), 'utf8'));
const lib = LIBRARY as Record<string, { names: Record<string, string> }>;
const out: Record<string, Record<string, string>> = { pl: {}, en: {} };
for (const lang of ['pl', 'en']) {
  const t = S[lang];
  out[lang].lead = lang === 'pl' ? 'Widzę, widzę coś…' : 'I spy with my little eye something…';
  out[lang]['lead.sound'] = lang === 'pl' ? 'Widzę, widzę coś, co mówi…' : 'I spy something that says…';
  for (const k of Object.keys(t)) if (/^(colour|shape|size|sound)\./.test(k)) out[lang][k] = t[k];
  for (const k of ['praise.0', 'praise.1', 'praise.2', 'guide.hello', 'guide.ask', 'guide.found', 'guide.parent', 'end.text']) out[lang][k] = t[k];
  const slugs = new Set(SCENES.flatMap((s) => s.items.map((p) => ITEMS[p.item].slug)));
  for (const slug of slugs) out[lang][`item.${slug}`] = lib[slug]?.names[lang] ?? slug;
}
console.log(JSON.stringify(out, null, 1));
