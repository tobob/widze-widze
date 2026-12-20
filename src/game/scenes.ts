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
      { item: 'clock', x: 0.13, y: 0.5, size: 0.15, tag: 'small' },
      { item: 'balloon', x: 0.5, y: 0.2, size: 0.2 },
      { item: 'teddy', x: 0.3, y: 0.56, size: 0.3, tag: 'big' },
      { item: 'car', x: 0.68, y: 0.7, size: 0.22 },
      { item: 'book', x: 0.5, y: 0.78, size: 0.18 },
      { item: 'ball', x: 0.14, y: 0.8, size: 0.18 },
      { item: 'block', x: 0.32, y: 0.87, size: 0.14, tag: 'small' },
      { item: 'heart-toy', x: 0.86, y: 0.84, size: 0.17 },
      { item: 'star', x: 0.64, y: 0.5, size: 0.16, tag: 'small' },
      { item: 'party-hat', x: 0.68, y: 0.9, size: 0.12 },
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
      { item: 'ladybug', x: 0.62, y: 0.7, size: 0.12, tag: 'small' },
      { item: 'frog', x: 0.4, y: 0.8, size: 0.2 },
      { item: 'snail', x: 0.75, y: 0.85, size: 0.18 },
    ],
  },
  {
    id: 'forest',
    aspect: 0.8,
    ready: true,
    palette: { skyTop: '#CFE6F7', skyBottom: '#E3F0DF', hillFar: '#9CCFA6', hillNear: '#6FB57F', ground: '#A9D49A' },
    items: [
      { item: 'tree', x: 0.2, y: 0.5, size: 0.26 },
      { item: 'jelen', x: 0.39, y: 0.5, size: 0.26 },
      { item: 'squirrel', x: 0.57, y: 0.5, size: 0.17 },
      { item: 'fox', x: 0.77, y: 0.5, size: 0.17 },
      { item: 'owl', x: 0.26, y: 0.67, size: 0.17 },
      { item: 'muchomor', x: 0.45, y: 0.67, size: 0.17 },
      { item: 'kasztan', x: 0.64, y: 0.67, size: 0.17 },
      { item: 'sarna', x: 0.83, y: 0.67, size: 0.17 },
      { item: 'dzieciol', x: 0.2, y: 0.84, size: 0.17 },
      { item: 'kret', x: 0.39, y: 0.84, size: 0.17 },
      { item: 'hedgehog', x: 0.57, y: 0.84, size: 0.12 },
      { item: 'acorn', x: 0.77, y: 0.84, size: 0.12 },
    ],
  },
  {
    id: 'spring',
    aspect: 0.8,
    ready: true,
    palette: { skyTop: '#D5ECF9', skyBottom: '#FFF3E0', hillFar: '#BFE5B8', hillNear: '#A5D99B', ground: '#CBEBB0' },
    items: [
      { item: 'butterfly', x: 0.17, y: 0.13, size: 0.14 },
      { item: 'bee', x: 0.4, y: 0.22, size: 0.14 },
      { item: 'jaskolka-dymowka', x: 0.47, y: 0.31, size: 0.14 },
      { item: 'bocian', x: 0.7, y: 0.13, size: 0.14 },
      { item: 'rainbow', x: 0.77, y: 0.22, size: 0.4 },
      { item: 'jablon-wiosna', x: 0.23, y: 0.5, size: 0.26 },
      { item: 'krokus', x: 0.48, y: 0.5, size: 0.17 },
      { item: 'tulipan', x: 0.73, y: 0.5, size: 0.17 },
      { item: 'stokrotka', x: 0.29, y: 0.67, size: 0.17 },
      { item: 'kwiat-jabloni', x: 0.54, y: 0.67, size: 0.17 },
      { item: 'chick', x: 0.79, y: 0.67, size: 0.17 },
      { item: 'koszyk-z-jajkami', x: 0.23, y: 0.84, size: 0.17 },
      { item: 'kielek', x: 0.48, y: 0.84, size: 0.12 },
      { item: 'kurczatko-w-skorupce', x: 0.73, y: 0.84, size: 0.12 },
    ],
  },
  {
    id: 'autumn',
    aspect: 0.8,
    ready: true,
    palette: { skyTop: '#F6D9B4', skyBottom: '#FDEFD7', hillFar: '#E9B77A', hillNear: '#D9985A', ground: '#E8C48A' },
    items: [
      { item: 'lisc-jesienny', x: 0.28, y: 0.13, size: 0.14 },
      { item: 'kite', x: 0.74, y: 0.22, size: 0.14 },
      { item: 'kupka-lisci', x: 0.2, y: 0.5, size: 0.26 },
      { item: 'jablon-jesien', x: 0.39, y: 0.5, size: 0.26 },
      { item: 'pumpkin', x: 0.57, y: 0.5, size: 0.26 },
      { item: 'kasztan', x: 0.77, y: 0.5, size: 0.17 },
      { item: 'acorn', x: 0.26, y: 0.67, size: 0.17 },
      { item: 'muchomor', x: 0.45, y: 0.67, size: 0.17 },
      { item: 'squirrel', x: 0.64, y: 0.67, size: 0.17 },
      { item: 'hedgehog', x: 0.83, y: 0.67, size: 0.17 },
      { item: 'umbrella', x: 0.2, y: 0.84, size: 0.17 },
      { item: 'boot', x: 0.39, y: 0.84, size: 0.17 },
      { item: 'galazka-jarzebiny', x: 0.57, y: 0.84, size: 0.17 },
      { item: 'sowa-sniezna', x: 0.77, y: 0.84, size: 0.17 },
    ],
  },
  {
    id: 'winter',
    aspect: 0.8,
    ready: true,
    palette: { skyTop: '#D6E6F5', skyBottom: '#F3F8FC', hillFar: '#E3EDF7', hillNear: '#F0F6FB', ground: '#FFFFFF', bare: true },
    items: [
      { item: 'snowflake', x: 0.28, y: 0.13, size: 0.14 },
      { item: 'sople', x: 0.74, y: 0.22, size: 0.14 },
      { item: 'balwanek-z-miotla', x: 0.2, y: 0.5, size: 0.26 },
      { item: 'sanki', x: 0.39, y: 0.5, size: 0.17 },
      { item: 'choinka', x: 0.57, y: 0.5, size: 0.17 },
      { item: 'czapka-z-pomponem', x: 0.77, y: 0.5, size: 0.17 },
      { item: 'mitten', x: 0.26, y: 0.67, size: 0.17 },
      { item: 'scarf', x: 0.45, y: 0.67, size: 0.17 },
      { item: 'iglo', x: 0.64, y: 0.67, size: 0.17 },
      { item: 'lyzwa', x: 0.83, y: 0.67, size: 0.17 },
      { item: 'karmnik', x: 0.2, y: 0.84, size: 0.17 },
      { item: 'narty', x: 0.39, y: 0.84, size: 0.17 },
      { item: 'lis-polarny-zima', x: 0.57, y: 0.84, size: 0.17 },
      { item: 'sikora-bogatka', x: 0.77, y: 0.84, size: 0.17 },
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
