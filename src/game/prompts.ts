/**
 * Riddle generator: from the items' tags in one scene it builds every unambiguous riddle (kind + key + the items that
 * are right answers), and picks a round of 5 with different kinds where possible. Stage 2 adds more modes on top.
 */
import { ITEMS } from './items';
import type { Mode, Prompt, PromptKind, Scene } from './types';

export const ROUND_LENGTH = 5;
const MAX_TARGETS = 3;

export function allPrompts(scene: Scene): Prompt[] {
  const by = new Map<string, Prompt>();
  const add = (kind: PromptKind, key: string, item: string) => {
    const id = `${kind}.${key}`;
    const p = by.get(id) ?? { kind, key, id, targets: [] };
    if (!p.targets.includes(item)) p.targets.push(item);
    by.set(id, p);
  };
  for (const pl of scene.items) {
    const it = ITEMS[pl.item];
    it.colours?.forEach((c) => add('colour', c, pl.item));
    it.shapes?.forEach((s) => add('shape', s, pl.item));
    if (it.sound) add('sound', it.sound, pl.item);
    if (pl.tag) add('size', pl.tag, pl.item);
  }
  return [...by.values()].filter((p) => p.targets.length <= MAX_TARGETS);
}

const shuffle = <T,>(a: T[]) => a.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1]);

export function makeSpyRound(scene: Scene, length = ROUND_LENGTH): Prompt[] {
  const pool = shuffle(allPrompts(scene));
  const round: Prompt[] = [];
  // first pass: one riddle per kind, second pass: whatever is left
  for (const kind of ['colour', 'sound', 'shape', 'size'] as const) {
    const p = pool.find((x) => x.kind === kind && !round.includes(x));
    if (p && round.length < length) round.push(p);
  }
  for (const p of pool) if (round.length < length && !round.includes(p)) round.push(p);
  return shuffle(round);
}

/** "Where is the cat?": the item's name instead of a trait (for the youngest). One item = one riddle. */
export function whereRound(scene: Scene, length = ROUND_LENGTH): Prompt[] {
  return shuffle(scene.items.map((p) => p.item))
    .slice(0, length)
    .map((item) => ({ kind: 'where' as const, key: item, id: `where.${item}`, targets: [item] }));
}

export const COUNT_MIN = 2;
export const COUNT_MAX = 5;
/** "How many farm animals?": groups of 2-5 items in the scene; the child taps them one by one. */
export function countPrompts(scene: Scene): Prompt[] {
  const by = new Map<string, string[]>();
  for (const pl of scene.items) {
    const g = ITEMS[pl.item].group;
    if (g) by.set(g, [...(by.get(g) ?? []), pl.item]);
  }
  return [...by.entries()]
    .filter(([, t]) => t.length >= COUNT_MIN && t.length <= COUNT_MAX)
    .map(([g, targets]) => ({ kind: 'count' as const, key: g, id: `count.${g}`, targets }));
}
/** Rounds are as long as the scene has groups (at most 5): counting is the calmest mode, a short round is fine. */
export function countRound(scene: Scene, length = ROUND_LENGTH): Prompt[] {
  return shuffle(countPrompts(scene)).slice(0, length);
}

/** "Somebody is hiding!": one item peeks out from behind a bush; touching it says peekaboo. */
export function hiddenRound(scene: Scene, length = ROUND_LENGTH): Prompt[] {
  // only things that can sensibly hide: not the barn, trees, the sun, a lamp, an igloo (`fixed`), nor floating things
  const movable = scene.items.map((p) => p.item).filter((i) => !ITEMS[i].fixed && !ITEMS[i].floats);
  return shuffle(movable)
    .slice(0, length)
    .map((item) => ({ kind: 'hidden' as const, key: item, id: `hidden.${item}`, targets: [item] }));
}

/** Role swap: the child picks, Edyta guesses wrong first (funny, gentle), then right. One round = 5 picks. */
export function swapRound(scene: Scene, length = ROUND_LENGTH): Prompt[] {
  const all = scene.items.map((p) => p.item);
  return Array.from({ length }, (_, i) => ({
    kind: 'swap' as const,
    key: `${i}`,
    id: `swap.${i}`,
    targets: all,
  }));
}
/** Edyta's wrong guess for the picked item: another item of the scene (never the same). */
export function swapDecoy(scene: Scene, picked: string): string {
  const others = scene.items.map((p) => p.item).filter((i) => i !== picked);
  return others[Math.floor(Math.random() * others.length)];
}

let lastId = '';
/** Never open a round with the riddle that closed the previous one. */
export function makeRound(scene: Scene, mode: Mode = 'spy', length = ROUND_LENGTH): Prompt[] {
  const r = buildRound(scene, mode, length);
  if (r.length > 1 && r[0].id === lastId) [r[0], r[r.length - 1]] = [r[r.length - 1], r[0]];
  if (r.length) lastId = r[r.length - 1].id;
  return r;
}

function buildRound(scene: Scene, mode: Mode, length: number): Prompt[] {
  switch (mode) {
    case 'where':
      return whereRound(scene, length);
    case 'count':
      return countRound(scene, length);
    case 'hidden':
      return hiddenRound(scene, length);
    case 'swap':
      return swapRound(scene, length);
    default:
      return makeSpyRound(scene, length);
  }
}
