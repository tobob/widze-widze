import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, FadeInDown, ReduceMotion, useAnimatedStyle, useSharedValue, withRepeat, withTiming, ZoomIn } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Art } from '@/art/art';
import { AppText } from '@/components/app-text';
import { Backdrop } from '@/components/backdrop';
import { useEdyta } from '@/components/bubble';
import { Edyta } from '@/components/tutorial/edyta';
import { LockIcon } from '@/components/icons';
import { RoundButton } from '@/components/round-button';
import { RADIUS, SHADOW, TONE } from '@/constants/ui';
import { ITEMS } from '@/game/items';
import { useEdytaMoves } from '@/game/use-edyta-moves';
import { isOpen, SCENES } from '@/game/scenes';
import { useMusic } from '@/hooks/use-music';
import { useTilt } from '@/hooks/use-tilt';
import { useT } from '@/i18n';
import { settingsStore, useSettings } from '@/storage/store';

/**
 * Start (Bob 2026-12-20: it must invite you to play): the sky scene behind, Edyta BIG (about the width of the screen)
 * with a large bubble asking whether we play, one huge round play button that breathes gently, and the scene cards in
 * a row at the bottom. No text to read for the child: the bubble is for the grown-up, the button is a triangle.
 */
export default function Start() {
  const { t } = useT();
  const { unlockAll, done } = useSettings();
  const { width, height } = useWindowDimensions();
  const edyta = useEdyta();
  const moves = useEdytaMoves(edyta);
  const { tilt, sensor } = useTilt();
  useMusic('menu_loop');
  // first launch: Edyta's guide (skippable); it marks itself seen
  useEffect(() => {
    if (!settingsStore.get().tutorialSeen) router.push('/tutorial');
  }, []);
  // she waves hello, then every so often nods again (slow: once in ~9 s)
  useEffect(() => {
    const first = setTimeout(() => {
      moves.wave();
      moves.talk();
    }, 700);
    const again = setInterval(() => moves.wave(), 9000);
    return () => {
      clearTimeout(first);
      clearInterval(again);
    };
  }, [moves]);

  const breath = useSharedValue(0);
  useEffect(() => {
    breath.set(withRepeat(withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.sin), reduceMotion: ReduceMotion.System }), -1, true));
  }, [breath]);
  const playStyle = useAnimatedStyle(() => ({ transform: [{ scale: 1 + breath.value * 0.07 }] }));
  const ringStyle = useAnimatedStyle(() => ({ opacity: 0.55 - breath.value * 0.45, transform: [{ scale: 1.08 + breath.value * 0.35 }] }));

  const landscape = width > height;
  // short screens (small phones): shrink Edyta, the bubble text and the play button so nothing is pushed off or overlaps
  const compact = height < 760;
  const card = Math.min(150, (width - 24 * 4) / 3);
  // measured: Edyta gets what is left of the hero after the bubble and the play button (so nothing overlaps at any font size)
  const [heroH, setHeroH] = useState(0);
  const [bubH, setBubH] = useState(0);
  const playH = compact ? 84 : 120;
  const roomLeft = heroH > 0 && bubH > 0 ? heroH - bubH - playH - 16 : 9999;
  const edytaSize = Math.max(44, Math.min(landscape ? height * 0.5 : width * 0.78, roomLeft, 520));
  const playScale = compact ? 0.7 : 1;
  // the scene to play now: the first one not yet finished that is open, else the first
  const next = SCENES.find((s) => isOpen(s.id, done, unlockAll) && !done.includes(s.id)) ?? SCENES[0];

  return (
    <View style={styles.root}>
      <Backdrop palette={SCENES[0].palette} tilt={tilt} />
      {sensor}
      <SafeAreaView style={styles.fill}>
        <View style={styles.top}>
          <RoundButton label={t('ui.help')} onPress={() => router.push('/tutorial')} size={56}>
            <AppText style={styles.q}>?</AppText>
          </RoundButton>
          <RoundButton label={t('ui.parents')} onPress={() => router.push('/parents')} size={56}>
            <LockIcon />
          </RoundButton>
        </View>
        <View style={styles.hero} onLayout={(e) => setHeroH(e.nativeEvent.layout.height)}>
          <Animated.View entering={ZoomIn.delay(200).springify().damping(14)} style={[styles.bubble, compact && styles.bubbleSmall]} onLayout={(e) => setBubH(e.nativeEvent.layout.height)}>
            <AppText style={[styles.bubbleText, compact && styles.bubbleTextSmall]} numberOfLines={compact ? 3 : undefined} adjustsFontSizeToFit={compact} minimumFontScale={0.7}>{t('guide.hello')}</AppText>
            <View style={styles.bubbleTail} />
          </Animated.View>
          <Animated.View entering={FadeInDown.delay(80).duration(600)}>
            <Pressable onPress={() => { moves.wave(); moves.talk(); }} accessibilityRole="button" accessibilityLabel={t('guide.hello')}>
              <Edyta size={edytaSize} mouth={edyta.mouth} hop={edyta.hop} tilt={edyta.tilt} look={{ x: edyta.lookX, y: edyta.lookY }} />
            </Pressable>
          </Animated.View>
          <View style={[styles.playWrap, { transform: [{ scale: playScale }], marginVertical: compact ? -18 : 0 }]}>
            <Animated.View pointerEvents="none" style={[styles.ring, ringStyle]} />
            <Animated.View style={playStyle}>
              <Pressable onPress={() => router.push(`/scene/${next.id}`)} accessibilityRole="button" accessibilityLabel={t('guide.go')} style={({ pressed }) => [styles.play, pressed && styles.pressed]}>
                <Svg width={54} height={54} viewBox="0 0 48 48">
                  <Path d="M17 10 L38 24 L17 38 Z" fill="#FFFFFF" stroke={TONE.ink} strokeWidth={3} strokeLinejoin="round" />
                </Svg>
              </Pressable>
            </Animated.View>
          </View>
        </View>
        <View style={styles.extras}>
          {(['room', 'walk', 'album'] as const).map((k) => (
            <Pressable
              key={k}
              onPress={() => router.push(`/${k}`)}
              accessibilityRole="button"
              accessibilityLabel={t(`mode.${k}`)}
              style={({ pressed }) => [styles.chip, compact && styles.chipSmall, pressed && styles.pressed]}
            >
              {(k === 'room' ? ['ball', 'teddy'] : k === 'walk' ? ['dog', 'tree'] : ['cow', 'cat']).slice(0, compact ? 1 : 2).map((id) => (
                <Art key={id} slug={ITEMS[id].slug} size={compact ? 26 : 30} />
              ))}
              <AppText style={styles.chipText}>{t(`mode.${k}`)}</AppText>
            </Pressable>
          ))}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cards} style={styles.cardsScroll}>
          {SCENES.map((s, i) => {
            const slugs = s.items.slice(0, 3).map((p) => ITEMS[p.item].slug);
            const open = isOpen(s.id, done, unlockAll);
            return (
              <Animated.View key={s.id} entering={FadeInDown.delay(300 + Math.min(i, 8) * 120).springify().damping(14)}>
                <Pressable
                  disabled={!open}
                  onPress={() => router.push(`/scene/${s.id}`)}
                  accessibilityRole="button"
                  accessibilityLabel={t(`scene.${s.id}`)}
                  style={({ pressed }) => [styles.card, { width: card, height: card, backgroundColor: s.palette.skyTop, opacity: open ? 1 : 0.55 }, pressed && styles.pressed]}
                >
                  <View style={[styles.hill, { backgroundColor: s.palette.hillNear }]} />
                  <View style={[styles.row, { marginBottom: card < 110 ? 14 : 0 }]}>
                    {slugs.map((slug) => (
                      <Art key={slug} slug={slug} size={card * 0.3} />
                    ))}
                  </View>
                  <AppText style={[styles.cardTitle, { width: card - 10, fontSize: card < 110 ? 12 : 16 }]} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.8}>{t(`scene.${s.id}`)}</AppText>
                  {!open ? (
                    <View style={styles.lock}>
                      <LockIcon size={22} />
                    </View>
                  ) : null}
                </Pressable>
              </Animated.View>
            );
          })}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: TONE.cream },
  fill: { flex: 1 },
  top: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 4 },
  q: { fontSize: 30, fontWeight: '800' },
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4 },
  bubble: { maxWidth: '86%', backgroundColor: TONE.white, borderRadius: 32, paddingVertical: 18, paddingHorizontal: 28, boxShadow: SHADOW.lifted },
  bubbleText: { fontSize: 30, lineHeight: 38, fontWeight: '800', textAlign: 'center', color: TONE.ink },
  bubbleTextSmall: { fontSize: 20, lineHeight: 25 },
  bubbleSmall: { paddingVertical: 10, paddingHorizontal: 20 },
  bubbleTail: { position: 'absolute', alignSelf: 'center', bottom: -10, width: 24, height: 24, backgroundColor: TONE.white, transform: [{ rotate: '45deg' }], borderRadius: 5 },
  playWrap: { marginTop: 2, alignItems: 'center', justifyContent: 'center', width: 140, height: 120 },
  ring: { position: 'absolute', width: 104, height: 104, borderRadius: 52, borderWidth: 5, borderColor: TONE.sun },
  play: { width: 104, height: 104, borderRadius: 52, backgroundColor: TONE.berry, borderWidth: 5, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', boxShadow: SHADOW.lifted },
  extras: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, paddingHorizontal: 16, paddingTop: 6 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 56, paddingHorizontal: 14, borderRadius: 28, backgroundColor: 'rgba(255,255,255,0.92)', boxShadow: SHADOW.soft },
  chipSmall: { minHeight: 48, paddingHorizontal: 12, borderRadius: 24 },
  chipText: { fontSize: 16, fontWeight: '800', color: TONE.ink, marginLeft: 4 },
  cardsScroll: { flexGrow: 0 },
  cards: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 14, gap: 18, alignItems: 'center' },
  lock: { position: 'absolute', top: 8, right: 8, width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.85)', alignItems: 'center', justifyContent: 'center' },
  card: { borderRadius: RADIUS.card, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', boxShadow: SHADOW.soft, borderWidth: 3, borderColor: 'rgba(255,255,255,0.85)' },
  hill: { position: 'absolute', left: -20, right: -20, bottom: -40, height: '55%', borderRadius: 200 },
  row: { flexDirection: 'row' },
  cardTitle: { position: 'absolute', bottom: 6, textAlign: 'center', fontSize: 16, fontWeight: '700', color: TONE.ink },
  pressed: { transform: [{ scale: 0.96 }] },
});
