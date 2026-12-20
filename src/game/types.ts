export type ColourId = 'red' | 'yellow' | 'blue' | 'green' | 'orange' | 'purple' | 'pink' | 'brown' | 'white' | 'black';
export type ShapeId = 'round' | 'square' | 'triangle' | 'heart' | 'star';
export type SizeId = 'big' | 'small';
export type SoundId = 'moo' | 'baa' | 'meow' | 'woof' | 'quack' | 'cluck' | 'oink' | 'bzz' | 'ribbit';
export type GroupId =
  | 'pet'
  | 'farm'
  | 'bug'
  | 'toy'
  | 'plant'
  | 'sky'
  | 'party'
  | 'home'
  | 'wild'
  | 'nut'
  | 'warm'
  | 'dish'
  | 'sweet'
  | 'food'
  | 'fruit'
  | 'veg'
  | 'sleep'
  | 'wash'
  | 'safari'
  | 'bigcat'
  | 'bird'
  | 'dino'
  | 'polar'
  | 'sand'
  | 'sea'
  | 'fish'
  | 'boat'
  | 'bus'
  | 'rescue'
  | 'machine'
  | 'ride'
  | 'rain'
  | 'deco'
  | 'santa'
  | 'planet'
  | 'strings'
  | 'wind'
  | 'drums'
  | 'summer'
  | 'shoe';
export type Mode = 'spy' | 'where' | 'count' | 'hidden' | 'swap';
/** The small funny move an item makes when touched (sound/animation names, see components/item-view.tsx). */
export type ReactionId = 'wiggle' | 'hop' | 'sway' | 'squish' | 'spin';

/** One Pastelki picture and what it can be asked about. `slug` = Pastelki library slug (tools/pastelki/sync.ts). */
export type Item = {
  slug: string;
  colours?: ColourId[];
  shapes?: ShapeId[];
  sound?: SoundId;
  /** Kind of thing, for "how many" riddles (2-5 of a group in a scene). */
  group?: GroupId;
  /** cannot move or hide (barn, trees, sun, igloo...): never chosen as the hider in hide and seek */
  fixed?: boolean;
  /** hangs in the air (sun, cloud, balloon, butterfly...): no ground shadow */
  floats?: boolean;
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
  palette: { skyTop: string; skyBottom: string; hillFar: string; hillNear: string; ground: string; sun?: boolean; room?: boolean; /** no grass tufts and flowers (snow) */ bare?: boolean; /** underwater light: slow caustic ripples over the whole scene */ water?: boolean };
  items: Placement[];
};

export type PromptKind = 'colour' | 'sound' | 'shape' | 'size' | 'where' | 'count' | 'hidden' | 'swap';
/** `key` is the colour / sound / shape / size id; `id` = `<kind>.<key>` (also the voice clip id). */
export type Prompt = {
  kind: PromptKind;
  key: string;
  id: string;
  targets: string[];
  /** swap mode: the funny wrong guess Edyta makes first (an item id). */
  decoy?: string;
};
