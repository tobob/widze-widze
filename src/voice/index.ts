/**
 * Edyta's voice layer. Voiced ONLY in Polish and English (recordings from Jacek, docs/VOICE-LINES.md); in every other
 * language the riddle is a speech bubble and nothing is played. Parents can switch the voice off (settings.edytaReads).
 *
 * Until the recordings exist `VOICE_FILES` is empty, so every call is a silent no-op: the bubble carries the game.
 * To add a clip: put the m4a in assets/voice/<lang>/<id>.m4a and add a `require` line below
 * (ids are listed by `npm run voice-manifest`).
 */
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';

import { out } from '@/audio/sound';
import { getLang, hasVoice } from '@/i18n';
import { settingsStore } from '@/storage/store';
import type { Prompt } from '@/game/types';

type Clips = Record<string, number>;
/** id -> required asset. Empty until Jacek's recordings land (stage 3). */
export const VOICE_FILES: Partial<Record<'pl' | 'en', Clips>> = {};

let player: AudioPlayer | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
/** Rough gap between the opening clip and the trait clip, until real clip durations are used. */
const LEAD_GAP_MS = 1500;

export function voiceEnabled(): boolean {
  return settingsStore.get().edytaReads && hasVoice(getLang());
}

export function hasClip(id: string): boolean {
  const lang = getLang();
  return (lang === 'pl' || lang === 'en') && VOICE_FILES[lang]?.[id] !== undefined;
}

function playClip(id: string) {
  const lang = getLang();
  const src = lang === 'pl' || lang === 'en' ? VOICE_FILES[lang]?.[id] : undefined;
  if (src === undefined) return;
  try {
    stopVoice();
    player = createAudioPlayer(src);
    player.volume = out(1);
    player.play();
  } catch {
    // voice must never crash play
  }
}

export function stopVoice() {
  if (timer) clearTimeout(timer);
  try {
    player?.pause();
    player?.remove();
  } catch {
    // ignore
  }
  player = null;
}

/** Speak one clip by id (item names, praise, guide lines). Silent when voice is off, unavailable or not recorded yet. */
export function say(id: string) {
  if (voiceEnabled()) playClip(id);
}

/** Speak a riddle: the opening "I spy something..." clip, then the trait clip. */
export function sayPrompt(p: Prompt) {
  if (!voiceEnabled()) return;
  playClip(p.kind === 'sound' ? 'lead.sound' : 'lead');
  timer = setTimeout(() => playClip(p.id), LEAD_GAP_MS);
}
