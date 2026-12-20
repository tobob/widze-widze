/** Game data sanity: every placed item exists and is synced, every ready scene yields a full round, ids are unique. */
import { LIBRARY } from '../src/art/library/svgs';
import { ITEMS } from '../src/game/items';
import { allPrompts, countPrompts, COUNT_MAX, COUNT_MIN, makeRound, ROUND_LENGTH, swapDecoy } from '../src/game/prompts';
import { SCENES } from '../src/game/scenes';

const lib = LIBRARY as Record<string, unknown>;
const errors: string[] = [];
for (const [id, it] of Object.entries(ITEMS)) if (!lib[it.slug]) errors.push(`item ${id}: picture "${it.slug}" not synced (npm run sync-art)`);
for (const s of SCENES) {
  const ids = s.items.map((p) => p.item);
  if (new Set(ids).size !== ids.length) errors.push(`${s.id}: an item is placed twice`);
  for (const p of s.items) if (!ITEMS[p.item]) errors.push(`${s.id}: unknown item ${p.item}`);
  if (s.ready) {
    if (s.items.length < 8) errors.push(`${s.id}: ready scenes need 8-12 items`);
    const r = makeRound(s);
    if (r.length < ROUND_LENGTH) errors.push(`${s.id}: only ${r.length} riddles (need ${ROUND_LENGTH}); ${allPrompts(s).length} possible`);
    // every mode yields a playable round; counting groups stay countable; swap guesses never equal the pick
    for (const mode of ['where', 'hidden', 'swap'] as const) {
      const m = makeRound(s, mode);
      if (m.length < ROUND_LENGTH) errors.push(`${s.id}: mode ${mode} gives ${m.length} steps (need ${ROUND_LENGTH})`);
      for (const p of m) for (const t of p.targets) if (!ITEMS[t]) errors.push(`${s.id}: ${p.id} targets unknown item ${t}`);
    }
    if (!makeRound(s, 'count').length) errors.push(`${s.id}: no group of ${COUNT_MIN}-${COUNT_MAX} items for counting`);
    for (const p of countPrompts(s)) if (p.targets.length < COUNT_MIN || p.targets.length > COUNT_MAX) errors.push(`${s.id}: ${p.id} has ${p.targets.length} items`);
    for (const pl of s.items) for (let i = 0; i < 20; i++) if (swapDecoy(s, pl.item) === pl.item) errors.push(`${s.id}: swap decoy equals ${pl.item}`);
    for (const p of r) if (!p.targets.length) errors.push(`${s.id}: riddle ${p.id} has no answer`);
  }
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`game ok: ${SCENES.length} scenes (${SCENES.filter((s) => s.ready).length} playable), ${Object.keys(ITEMS).length} items`);
