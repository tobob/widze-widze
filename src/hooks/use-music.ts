import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

import type { MusicId } from '@/audio';
import { setMusic } from '@/audio/sound';

/** Plays `id` as the background loop while the calling screen is focused (null = silence). */
export function useMusic(id: MusicId | null) {
  useFocusEffect(
    useCallback(() => {
      setMusic(id);
    }, [id]),
  );
}
