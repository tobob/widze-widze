/**
 * Album: a quiet picture book of the things the child has found in scenes. No counts, no percentages, no
 * "collect them all", nothing locked. Tap a picture: its name is spoken and it moves the way it does in the game.
 */
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { namesOf } from '@/art/art';
import { AppText } from '@/components/app-text';
import { Backdrop } from '@/components/backdrop';
import { EdytaBubble, useEdyta } from '@/components/bubble';
import { HomeIcon } from '@/components/icons';
import { ItemView } from '@/components/item-view';
import { RoundButton } from '@/components/round-button';
import { SHADOW, TONE } from '@/constants/ui';
import { ITEMS } from '@/game/items';
import { SCENES } from '@/game/scenes';
import { useMusic } from '@/hooks/use-music';
import { useTilt } from '@/hooks/use-tilt';
import { itemName, useT } from '@/i18n';
import { useSettings } from '@/storage/store';
import { say } from '@/voice';

export default function Album() {
  const { t, lang } = useT();
  const edyta = useEdyta();
  const { found } = useSettings();
  const { tilt, sensor } = useTilt();
  const [react, setReact] = useState<Record<string, number>>({});
  useMusic('menu_loop');
  const ids = found.filter((id) => ITEMS[id]);
  return (
    <View style={styles.root}>
      {sensor}
      <Backdrop palette={SCENES[0].palette} tilt={tilt} />
      <SafeAreaView style={styles.fill}>
        <View style={styles.top}>
          <RoundButton label={t('ui.home')} onPress={() => router.back()} size={60}>
            <HomeIcon />
          </RoundButton>
        </View>
        {ids.length === 0 ? (
          <View style={styles.bubble}>
            <EdytaBubble text={t('album.empty')} state={edyta} size={110} />
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.grid}>
            {ids.map((id) => {
              const item = ITEMS[id];
              const name = itemName(namesOf(item.slug), lang);
              return (
                <View key={id} style={styles.cell}>
                  <View style={styles.pic}>
                    <ItemView
                      slug={item.slug}
                      size={110}
                      reaction={item.reaction}
                      react={react[id] ?? 0}
                      hint={false}
                      label={name}
                      onTap={() => {
                        say(`item.${item.slug}`);
                        setReact((r) => ({ ...r, [id]: (r[id] ?? 0) + 1 }));
                      }}
                    />
                  </View>
                  <AppText style={styles.name}>{name}</AppText>
                </View>
              );
            })}
          </ScrollView>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: TONE.cream },
  fill: { flex: 1 },
  top: { paddingHorizontal: 16, paddingTop: 4 },
  bubble: { paddingHorizontal: 16, paddingTop: 24 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 14, padding: 18 },
  cell: { width: 150, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.88)', borderRadius: 26, paddingVertical: 10, boxShadow: SHADOW.soft },
  pic: { width: 110, height: 110 },
  name: { fontSize: 18, fontWeight: '800', color: TONE.ink, textAlign: 'center', paddingHorizontal: 6, marginTop: 6 },
});
