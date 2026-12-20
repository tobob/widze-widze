export type ColourId = 'red' | 'yellow' | 'blue' | 'green' | 'orange' | 'purple' | 'pink' | 'brown' | 'white' | 'black';
export type ShapeId = 'round' | 'square' | 'triangle' | 'heart' | 'star';
export type SizeId = 'big' | 'small';
export type SoundId = 'moo' | 'baa' | 'meow' | 'woof' | 'quack' | 'cluck' | 'oink' | 'bzz' | 'ribbit';
/** The small funny move an item makes when touched (sound/animation names, see components/item-view.tsx). */
export type ReactionId = 'wiggle' | 'hop' | 'sway' | 'squish' | 'spin';

/** One Pastelki picture and what it can be asked about. `slug` = Pastelki library slug (tools/pastelki/sync.ts). */
export type Item = {
  slug: string;
  colours?: ColourId[];
  shapes?: ShapeId[];
  sound?: SoundId;
  reaction: ReactionId;
};

/** An item placed in a scene: centre (x of width, y of height, both 0..1) and size as a fraction of the scene width. */
export type Placement = { item: string; x: number; y: number; size: number; tag?: SizeId };

export type Scene = {
  id: string;
  /** i18n key `scene.<id>` */
  /** Scene board aspect ratio, width / height. */
  aspect: number;
  /** false = data skeleton only (not shown as playable). */
  ready: boolean;
  palette: { skyTop: string; skyBottom: string; hillFar: string; hillNear: string; ground: string; sun?: boolean };
  items: Placement[];
};

export type PromptKind = 'colour' | 'sound' | 'shape' | 'size';
/** `key` is the colour / sound / shape / size id; `id` = `<kind>.<key>` (also the voice clip id). */
export type Prompt = { kind: PromptKind; key: string; id: string; targets: string[] };
