/**
 * "Find it in your room": Edyta asks for something of one colour, the phone waits (no camera, no photos, no timer),
 * and a grown-up taps "We found it!". Put the phone down and look around together.
 */
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { playSfx } from '@/audio/sound';
import { AppText } from '@/components/app-text';
import { Backdrop } from '@/components/backdrop';
import { EdytaBubble, useEdyta } from '@/components/bubble';
import { HomeIcon } from '@/components/icons';
import { RoundButton } from '@/components/round-button';
import { SHADOW, TONE } from '@/constants/ui';
import { SCENES } from '@/game/scenes';
import type { ColourId } from '@/game/types';
import { useEdytaMoves } from '@/game/use-edyta-moves';
import { say } from '@/voice';
import { useMusic } from '@/hooks/use-music';
import { useTilt } from '@/hooks/use-tilt';
import { trf, useT } from '@/i18n';

export const COLOUR_HEX: Record<ColourId, string> = {
  red: '#E5534B',
  yellow: '#F6C945',
  blue: '#4A90D9',
  green: '#5BB36A',
  orange: '#F28C38',
  purple: '#9B6BC9',
  pink: '#F29BB8',
  brown: '#9C6B4A',
  white: '#FFFFFF',
  black: '#4B4453',
};
const ASK: ColourId[] = ['red', 'yellow', 'blue', 'green', 'orange', 'purple', 'pink', 'brown', 'white'];

export default function Room() {
  const { t } = useT();
  const edyta = useEdyta();
  const [i, setI] = useState(0);
  const colour = ASK[i % ASK.length];
  useMusic('play_loop_calm');
  const { tilt, sensor } = useTilt();
  const moves = useEdytaMoves(edyta);
  const next = () => {
    playSfx('correct');
    say(`praise.${i % 3}`);
    moves.hop();
    setI((n) => n + 1);
  };
  return (
    <View style={styles.root}>
      {sensor}
      <Backdrop palette={SCENES[2].palette} tilt={tilt} />
      <SafeAreaView style={styles.fill}>
        <View style={styles.top}>
          <RoundButton label={t('ui.home')} onPress={() => router.back()} size={60}>
            <HomeIcon />
          </RoundButton>
        </View>
        <View style={styles.bubble}>
          <EdytaBubble text={trf('room.ask', { x: t(`colour.${colour}`) })} state={edyta} size={96} />
        </View>
        <View style={styles.centre}>
          <Animated.View key={colour} entering={ZoomIn.duration(600)} style={[styles.swatch, { backgroundColor: COLOUR_HEX[colour] }]} />
          <Animated.View entering={FadeIn.delay(600)}>
            <AppText style={styles.hint}>{t('room.hint')}</AppText>
          </Animated.View>
        </View>
        <View style={styles.bottom}>
          <Pressable onPress={next} accessibilityRole="button" accessibilityLabel={t('room.found')} style={({ pressed }) => [styles.btn, pressed && { opacity: 0.85 }]}>
            <AppText style={styles.btnText}>{t('room.found')}</AppText>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: TONE.cream },
  fill: { flex: 1 },
  top: { paddingHorizontal: 16, paddingTop: 4 },
  bubble: { paddingHorizontal: 16, paddingTop: 8 },
  centre: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 28 },
  swatch: { width: 230, height: 230, borderRadius: 115, borderWidth: 8, borderColor: TONE.ink, boxShadow: SHADOW.lifted },
  hint: { fontSize: 24, fontWeight: '700', color: TONE.ink, textAlign: 'center', marginHorizontal: 40, paddingVertical: 12, paddingHorizontal: 22, borderRadius: 26, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.9)' },
  bottom: { alignItems: 'center', paddingBottom: 36 },
  btn: { minWidth: 280, minHeight: 84, borderRadius: 42, backgroundColor: TONE.leaf, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, boxShadow: SHADOW.lifted },
  btnText: { fontSize: 28, fontWeight: '800', color: TONE.white },
});
