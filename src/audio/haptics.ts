/**
 * Soft haptics that ride along with the sound effects (app-polish C1: every touch answers with look + sound + feel).
 * Light only: nothing sharper than a gentle tap, never a pattern, never repeated faster than the sound gap.
 * The OS ignores the call on devices without a taptic engine and on simulators; failures are swallowed.
 */
import * as Haptics from 'expo-haptics';

import type { SfxId } from '@/audio';

const SOFT: Partial<Record<SfxId, Haptics.ImpactFeedbackStyle>> = {
  tap: Haptics.ImpactFeedbackStyle.Light,
  pop: Haptics.ImpactFeedbackStyle.Light,
  r_hop: Haptics.ImpactFeedbackStyle.Soft,
  r_squish: Haptics.ImpactFeedbackStyle.Soft,
  r_wiggle: Haptics.ImpactFeedbackStyle.Soft,
  r_sway: Haptics.ImpactFeedbackStyle.Soft,
  r_spin: Haptics.ImpactFeedbackStyle.Soft,
  sparkle: Haptics.ImpactFeedbackStyle.Soft,
};

export function feel(id: SfxId) {
  try {
    if (id === 'correct' || id === 'world_complete' || id === 'rainbow') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      return;
    }
    const style = SOFT[id];
    if (style !== undefined) void Haptics.impactAsync(style).catch(() => {});
  } catch {
    // Haptics must never crash play.
  }
}
