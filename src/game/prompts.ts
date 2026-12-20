/**
 * Riddle generator: from the items' tags in one scene it builds every unambiguous riddle (kind + key + the items that
 * are right answers), and picks a round of 5 with different kinds where possible. Stage 2 adds more modes on top.
 */
import { ITEMS } from './items';
import type { Prompt, PromptKind, Scene } from './types';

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

export function makeRound(scene: Scene, length = ROUND_LENGTH): Prompt[] {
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
