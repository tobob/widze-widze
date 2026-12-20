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
  cow: { slug: 'krowa', group: 'farm', sound: 'moo', reaction: 'squish' },
  lamb: { slug: 'lamb', group: 'farm', sound: 'baa', reaction: 'hop' },
  cat: { slug: 'cat', group: 'pet', colours: ['orange'], sound: 'meow', reaction: 'wiggle' },
  dog: { slug: 'dog', group: 'pet', colours: ['brown'], sound: 'woof', reaction: 'wiggle' },
  duck: { slug: 'duck', group: 'farm', colours: ['yellow'], sound: 'quack', reaction: 'sway' },
  hen: { slug: 'hen', group: 'farm', sound: 'cluck', reaction: 'hop' },
  pig: { slug: 'prosiaczek', group: 'farm', colours: ['pink'], sound: 'oink', reaction: 'squish' },
  sun: { slug: 'sun', floats: true, group: 'sky', colours: ['yellow'], shapes: ['round'], reaction: 'spin' },
  tree: { slug: 'tree', group: 'plant', colours: ['green'], reaction: 'sway' },
  // playroom
  ball: { slug: 'ball', group: 'toy', colours: ['blue'], shapes: ['round'], reaction: 'spin' },
  block: { slug: 'block', group: 'toy', colours: ['blue'], shapes: ['square'], reaction: 'squish' },
  teddy: { slug: 'teddy', group: 'toy', colours: ['brown'], reaction: 'wiggle' },
  car: { slug: 'car', group: 'toy', colours: ['red'], reaction: 'sway' },
  balloon: { slug: 'balloon', floats: true, group: 'party', colours: ['red'], shapes: ['round'], reaction: 'hop' },
  book: { slug: 'book', group: 'home', colours: ['green'], shapes: ['square'], reaction: 'squish' },
  lamp: { slug: 'lamp', group: 'home', colours: ['orange'], reaction: 'wiggle' },
  'heart-toy': { slug: 'heart-toy', group: 'party', colours: ['pink'], shapes: ['heart'], reaction: 'squish' },
  star: { slug: 'star', floats: true, group: 'party', colours: ['yellow'], shapes: ['star'], reaction: 'spin' },
  'party-hat': { slug: 'party-hat', group: 'party', colours: ['blue'], shapes: ['triangle'], reaction: 'wiggle' },
  clock: { slug: 'clock', floats: true, group: 'home', colours: ['blue'], shapes: ['round'], reaction: 'wiggle' },
  // garden
  bee: { slug: 'bee', floats: true, group: 'bug', colours: ['yellow'], sound: 'bzz', reaction: 'sway' },
  butterfly: { slug: 'butterfly', floats: true, group: 'bug', colours: ['purple'], reaction: 'sway' },
  ladybug: { slug: 'ladybug', group: 'bug', colours: ['red'], shapes: ['round'], reaction: 'hop' },
  flower: { slug: 'flower', group: 'plant', colours: ['pink'], reaction: 'sway' },
  snail: { slug: 'snail', group: 'bug', colours: ['orange'], reaction: 'squish' },
  frog: { slug: 'frog', group: 'bug', colours: ['green'], sound: 'ribbit', reaction: 'hop' },
  cloud: { slug: 'cloud', floats: true, group: 'sky', colours: ['white'], reaction: 'sway' },
  rainbow: { slug: 'rainbow', floats: true, group: 'sky', reaction: 'sway' },
  mushroom: { slug: 'mushroom', group: 'plant', colours: ['brown'], reaction: 'squish' },
  // guide
  apple: { slug: 'apple', colours: ['red'], shapes: ['round'], reaction: 'hop' },
  banana: { slug: 'banana', colours: ['yellow'], reaction: 'sway' },
};

export const ITEM_SLUGS = [...new Set(Object.values(ITEMS).map((i) => i.slug))];
