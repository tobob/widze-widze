import { useCallback, useMemo } from 'react';
import { Easing, ReduceMotion, withSequence, withTiming } from 'react-native-reanimated';

import type { EdytaState } from '@/components/bubble';
import { speaking } from '@/voice';

const tm = (to: number, ms: number) => withTiming(to, { duration: ms, easing: Easing.inOut(Easing.sin), reduceMotion: ReduceMotion.System });

/** Edyta's few calm gestures: a happy hop, a wave (tilt) and a short "talking" mouth. */
export function useEdytaMoves(s: EdytaState) {
  const hop = useCallback(() => s.hop.set(withSequence(tm(14, 260), tm(0, 340))), [s.hop]);
  const wave = useCallback(() => s.tilt.set(withSequence(tm(-6, 300), tm(6, 400), tm(-4, 400), tm(0, 300))), [s.tilt]);
  const talk = useCallback(() => speaking() || s.mouth.set(withSequence(tm(0.7, 250), tm(0.1, 250), tm(0.6, 250), tm(0.1, 250), tm(0, 200))), [s.mouth]);
  return useMemo(() => ({ hop, wave, talk }), [hop, wave, talk]);
}
