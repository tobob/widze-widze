import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Art } from '@/art/art';
import { AppText } from '@/components/app-text';
import { EdytaBubble, useEdyta } from '@/components/bubble';
import { LockIcon } from '@/components/icons';
import { RoundButton } from '@/components/round-button';
import { RADIUS, SHADOW, TONE } from '@/constants/ui';
import { ITEMS } from '@/game/items';
import { useEdytaMoves } from '@/game/use-edyta-moves';
import { SCENES } from '@/game/scenes';
import { useMusic } from '@/hooks/use-music';
import { useT } from '@/i18n';
import { settingsStore } from '@/storage/store';

/** Start: big picture cards, one per scene. No text to read; Edyta's "?" and the grown-ups' lock sit in the corners. */
export default function Start() {
  const { t } = useT();
  const { width } = useWindowDimensions();
  const edyta = useEdyta();
  const moves = useEdytaMoves(edyta);
  useMusic('menu_loop');
  // first launch: Edyta's guide (skippable); it marks itself seen
  useEffect(() => {
    if (!settingsStore.get().tutorialSeen) router.push('/tutorial');
  }, []);
  const card = Math.min(260, (width - 24 * 3) / 2);

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.top}>
        <RoundButton label={t('ui.help')} onPress={() => router.push('/tutorial')} size={52}>
          <AppText style={styles.q}>?</AppText>
        </RoundButton>
        <RoundButton label={t('ui.parents')} onPress={() => router.push('/parents')} size={52}>
          <LockIcon />
        </RoundButton>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <AppText style={styles.title} accessibilityRole="header">
          {t('title')}
        </AppText>
        <View style={styles.cards}>
          {SCENES.map((s) => {
            const slugs = s.items.slice(0, 3).map((p) => ITEMS[p.item].slug);
            return (
              <Pressable
                key={s.id}
                disabled={!s.ready}
                onPress={() => router.push(`/scene/${s.id}`)}
                accessibilityRole="button"
                accessibilityLabel={t(`scene.${s.id}`)}
                style={({ pressed }) => [styles.card, { width: card, height: card, backgroundColor: s.palette.skyTop, opacity: s.ready ? 1 : 0.45 }, pressed && styles.pressed]}
              >
                <View style={[styles.hill, { backgroundColor: s.palette.hillNear }]} />
                <View style={styles.row}>
                  {slugs.map((slug) => (
                    <Art key={slug} slug={slug} size={card * 0.3} />
                  ))}
                </View>
                <AppText style={styles.cardTitle}>{t(`scene.${s.id}`)}</AppText>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <View style={styles.edyta}>
        <EdytaBubble text={t('guide.hello')} state={edyta} size={96} onPress={() => moves.wave()} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: TONE.cream },
  top: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 4 },
  q: { fontSize: 28, fontWeight: '800' },
  content: { alignItems: 'center', padding: 24, gap: 24 },
  title: { fontSize: 38, fontWeight: '900', textAlign: 'center', color: TONE.berryDeep },
  cards: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 24 },
  card: { borderRadius: RADIUS.card, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', boxShadow: SHADOW.soft },
  hill: { position: 'absolute', left: -20, right: -20, bottom: -40, height: '55%', borderRadius: 200 },
  row: { flexDirection: 'row' },
  cardTitle: { position: 'absolute', bottom: 10, fontSize: 18, fontWeight: '700', color: TONE.ink },
  pressed: { transform: [{ scale: 0.97 }] },
  edyta: { paddingHorizontal: 16, paddingBottom: 8 },
});
