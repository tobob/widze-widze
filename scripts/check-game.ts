/** Game data sanity: every placed item exists and is synced, every ready scene yields a full round, ids are unique. */
import { LIBRARY } from '../src/art/library/svgs';
import { ITEMS } from '../src/game/items';
import { allPrompts, makeRound, ROUND_LENGTH } from '../src/game/prompts';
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
    for (const p of r) if (!p.targets.length) errors.push(`${s.id}: riddle ${p.id} has no answer`);
  }
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`game ok: ${SCENES.length} scenes (${SCENES.filter((s) => s.ready).length} playable), ${Object.keys(ITEMS).length} items`);
