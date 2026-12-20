/**
 * Scenes are data: palette of the Skia backdrop + items with positions. Stage 1 ships one playable scene (farm);
 * the others are data skeletons (`ready: false`). All scenes planned for 1.0: docs/DESIGN.md.
 * Positions: centre x/y as a fraction of the board width/height, size as a fraction of the board width.
 */
import type { Scene } from './types';

export const SCENES: Scene[] = [
  {
    id: 'farm',
    aspect: 0.8,
    ready: true,
    palette: { skyTop: '#CFE6F7', skyBottom: '#FDEFD7', hillFar: '#AEDDB5', hillNear: '#8FCB93', ground: '#C8E6B8', sun: false },
    items: [
      { item: 'sun', x: 0.82, y: 0.1, size: 0.2 },
      { item: 'tree', x: 0.14, y: 0.34, size: 0.32, tag: 'big' },
      { item: 'barn', x: 0.5, y: 0.4, size: 0.38, tag: 'big' },
      { item: 'traktor', x: 0.84, y: 0.5, size: 0.26 },
      { item: 'cow', x: 0.24, y: 0.63, size: 0.26 },
      { item: 'lamb', x: 0.5, y: 0.6, size: 0.2 },
      { item: 'pig', x: 0.79, y: 0.71, size: 0.2 },
      { item: 'dog', x: 0.16, y: 0.76, size: 0.2 },
      { item: 'cat', x: 0.4, y: 0.8, size: 0.17 },
      { item: 'hen', x: 0.62, y: 0.87, size: 0.15 },
      { item: 'duck', x: 0.87, y: 0.89, size: 0.11, tag: 'small' },
    ],
  },
  {
    id: 'playroom',
    aspect: 0.8,
    ready: true,
    palette: { skyTop: '#F0E8F8', skyBottom: '#FFF8EC', hillFar: '#FBE59E', hillNear: '#F9C79A', ground: '#F8E2BE', room: true },
    items: [
      { item: 'lamp', x: 0.86, y: 0.52, size: 0.22 },
      { item: 'clock', x: 0.15, y: 0.16, size: 0.15, tag: 'small' },
      { item: 'balloon', x: 0.5, y: 0.2, size: 0.2 },
      { item: 'teddy', x: 0.3, y: 0.56, size: 0.3, tag: 'big' },
      { item: 'car', x: 0.68, y: 0.7, size: 0.22 },
      { item: 'book', x: 0.5, y: 0.78, size: 0.18 },
      { item: 'ball', x: 0.14, y: 0.8, size: 0.18 },
      { item: 'block', x: 0.32, y: 0.92, size: 0.14, tag: 'small' },
      { item: 'heart-toy', x: 0.86, y: 0.84, size: 0.17 },
      { item: 'star', x: 0.7, y: 0.38, size: 0.12, tag: 'small' },
      { item: 'party-hat', x: 0.68, y: 0.94, size: 0.12 },
    ],
  },
  {
    id: 'garden',
    aspect: 0.8,
    ready: true,
    palette: { skyTop: '#CFE6F7', skyBottom: '#E3F4E5', hillFar: '#AEDDB5', hillNear: '#7FC48B', ground: '#B5DEA5' },
    items: [
      { item: 'rainbow', x: 0.5, y: 0.14, size: 0.5, tag: 'big' },
      { item: 'cloud', x: 0.15, y: 0.1, size: 0.2 },
      { item: 'butterfly', x: 0.75, y: 0.35, size: 0.16 },
      { item: 'bee', x: 0.3, y: 0.38, size: 0.14 },
      { item: 'flower', x: 0.55, y: 0.55, size: 0.22 },
      { item: 'mushroom', x: 0.85, y: 0.62, size: 0.17 },
      { item: 'ladybug', x: 0.2, y: 0.62, size: 0.12, tag: 'small' },
      { item: 'frog', x: 0.4, y: 0.8, size: 0.2 },
      { item: 'snail', x: 0.75, y: 0.85, size: 0.18 },
    ],
  },
];

export const sceneById = (id: string) => SCENES.find((s) => s.id === id);

/** A scene is open when it is the first, when the one before it was played to the end, or when grown-ups opened everything. */
export function isOpen(sceneId: string, done: string[], unlockAll: boolean): boolean {
  if (unlockAll) return true;
  const playable = SCENES.filter((s) => s.ready);
  const i = playable.findIndex((s) => s.id === sceneId);
  if (i < 0) return false;
  return i === 0 || done.includes(sceneId) || done.includes(playable[i - 1].id);
}
