/**
 * Audio assets. Sounds are the Pasujki set (synthesised by the studio, no third-party audio).
 * TODO (stage 3): own reactions per item (animal sounds, boing, sneeze) ordered from the sound pipeline.
 */
export type SfxId = 'tap' | 'pop' | 'sparkle' | 'correct' | 'world_complete' | 'rainbow' | 'r_hop' | 'r_sway' | 'r_squish' | 'r_wiggle' | 'r_spin';
export type MusicId = 'menu_loop' | 'play_loop_calm';

export const SFX: Record<SfxId, number> = {
  tap: require('../../assets/audio/tap.m4a'),
  pop: require('../../assets/audio/pop.m4a'),
  sparkle: require('../../assets/audio/sparkle.m4a'),
  correct: require('../../assets/audio/correct.m4a'),
  world_complete: require('../../assets/audio/world_complete.m4a'),
  rainbow: require('../../assets/audio/rainbow.m4a'),
  r_hop: require('../../assets/audio/r_hop.m4a'),
  r_sway: require('../../assets/audio/r_sway.m4a'),
  r_squish: require('../../assets/audio/r_squish.m4a'),
  r_wiggle: require('../../assets/audio/r_wiggle.m4a'),
  r_spin: require('../../assets/audio/r_spin.m4a'),
};

export const MUSIC: Record<MusicId, number> = {
  menu_loop: require('../../assets/audio/menu_loop.m4a'),
  play_loop_calm: require('../../assets/audio/play_loop_calm.m4a'),
};

/** Playback volumes (0..1): music sits about 10 dB under the effects. */
export const VOLUME = { music: 0.3, sfx: 0.8, musicDucked: 0.15 };
