/**
 * Catalogue of every Pastelki picture the game uses (slug = id in https://pastelki.club/api/library).
 * Add an item here, run `npm run sync-art` and it is available to every scene. Tags drive the riddles: an item is
 * only a right answer for a colour/shape/sound it is tagged with, so tag only what is clearly true.
 */
import type { Item } from './types';

export const ITEMS: Record<string, Item> = {
  // farm
  barn: { slug: 'barn', colours: ['red'], shapes: ['square'], reaction: 'sway' },
  traktor: { slug: 'traktor', colours: ['red'], reaction: 'hop' },
  cow: { slug: 'cow', sound: 'moo', reaction: 'squish' },
  lamb: { slug: 'lamb', sound: 'baa', reaction: 'hop' },
  cat: { slug: 'cat', colours: ['orange'], sound: 'meow', reaction: 'wiggle' },
  dog: { slug: 'dog', colours: ['brown'], sound: 'woof', reaction: 'wiggle' },
  duck: { slug: 'duck', colours: ['yellow'], sound: 'quack', reaction: 'sway' },
  hen: { slug: 'hen', sound: 'cluck', reaction: 'hop' },
  pig: { slug: 'pig', colours: ['pink'], sound: 'oink', reaction: 'squish' },
  sun: { slug: 'sun', colours: ['yellow'], shapes: ['round'], reaction: 'spin' },
  tree: { slug: 'tree', colours: ['green'], reaction: 'sway' },
  // playroom
  ball: { slug: 'ball', colours: ['blue'], shapes: ['round'], reaction: 'spin' },
  block: { slug: 'block', colours: ['blue'], shapes: ['square'], reaction: 'squish' },
  teddy: { slug: 'teddy', colours: ['brown'], reaction: 'wiggle' },
  car: { slug: 'car', colours: ['red'], reaction: 'sway' },
  balloon: { slug: 'balloon', colours: ['red'], shapes: ['round'], reaction: 'hop' },
  book: { slug: 'book', colours: ['green'], shapes: ['square'], reaction: 'squish' },
  lamp: { slug: 'lamp', colours: ['orange'], reaction: 'wiggle' },
  'heart-toy': { slug: 'heart-toy', colours: ['pink'], shapes: ['heart'], reaction: 'squish' },
  star: { slug: 'star', colours: ['yellow'], shapes: ['star'], reaction: 'spin' },
  'party-hat': { slug: 'party-hat', colours: ['blue'], shapes: ['triangle'], reaction: 'wiggle' },
  clock: { slug: 'clock', colours: ['blue'], shapes: ['round'], reaction: 'wiggle' },
  // garden
  bee: { slug: 'bee', colours: ['yellow'], sound: 'bzz', reaction: 'sway' },
  butterfly: { slug: 'butterfly', colours: ['purple'], reaction: 'sway' },
  ladybug: { slug: 'ladybug', colours: ['red'], shapes: ['round'], reaction: 'hop' },
  flower: { slug: 'flower', colours: ['pink'], reaction: 'sway' },
  snail: { slug: 'snail', colours: ['orange'], reaction: 'squish' },
  frog: { slug: 'frog', colours: ['green'], sound: 'ribbit', reaction: 'hop' },
  cloud: { slug: 'cloud', colours: ['white'], reaction: 'sway' },
  rainbow: { slug: 'rainbow', reaction: 'sway' },
  mushroom: { slug: 'mushroom', colours: ['brown'], reaction: 'squish' },
  // guide
  apple: { slug: 'apple', colours: ['red'], shapes: ['round'], reaction: 'hop' },
  banana: { slug: 'banana', colours: ['yellow'], reaction: 'sway' },
};

export const ITEM_SLUGS = [...new Set(Object.values(ITEMS).map((i) => i.slug))];
