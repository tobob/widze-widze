/**
 * Shared frame for the side modes (In your room, A walk, My album): same backdrop, music, Home button, content width.
 * Keeps the three screens looking like one product instead of three separate experiments.
 */
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Backdrop } from '@/components/backdrop';
import { HomeIcon } from '@/components/icons';
import { RoundButton } from '@/components/round-button';
import { TONE } from '@/constants/ui';
import { SCENES } from '@/game/scenes';
import { useMusic } from '@/hooks/use-music';
import { useTilt } from '@/hooks/use-tilt';
import { useT } from '@/i18n';

/** Widest the content gets (tablets): the phone layout, centred, instead of stretching across an iPad. */
export const MODE_WIDTH = 640;
/** Free height above a mode screen's first bubble (the Home row, right of the button). */
export const HEADROOM = 72;

export function ModeScreen({ scene = 0, music = 'play_loop_calm', children, overlay }: { scene?: number; music?: 'play_loop_calm' | 'menu_loop'; children: ReactNode; overlay?: ReactNode }) {
  const { t } = useT();
  const { tilt, sensor } = useTilt();
  useMusic(music);
  return (
    <View style={styles.root}>
      {sensor}
      <Backdrop palette={SCENES[scene].palette} tilt={tilt} />
      <SafeAreaView style={styles.fill}>
        <View style={styles.top}>
          <RoundButton label={t('ui.home')} onPress={() => router.back()} size={60}>
            <HomeIcon />
          </RoundButton>
        </View>
        <View style={styles.body}>{children}</View>
      </SafeAreaView>
      {overlay}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: TONE.cream },
  fill: { flex: 1 },
  top: { paddingHorizontal: 16, paddingTop: 4 },
  body: { flex: 1, width: '100%', maxWidth: MODE_WIDTH, alignSelf: 'center' },
});
