import { router, Stack, type ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { initSound } from '@/audio/sound';
import { ShaderWarmup } from '@/components/shader-warmup';
import { QualityGuard, useQuality } from '@/perf';
import { HomeIcon } from '@/components/icons';
import { RoundButton } from '@/components/round-button';
import { TONE } from '@/constants/ui';

SplashScreen.preventAutoHideAsync().catch(() => {});
SplashScreen.setOptions({ duration: 500, fade: true });

/** If a screen ever fails, the child sees a calm cream screen and one big Home button, never a red error. */
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return (
    <View style={styles.calm}>
      <RoundButton
        label="Home"
        size={96}
        onPress={() => {
          retry().catch(() => {});
          router.replace('/');
        }}
      >
        <HomeIcon size={48} />
      </RoundButton>
    </View>
  );
}

export default function RootLayout() {
  const lite = useQuality() === 'lite';
  useEffect(() => {
    initSound();
    // two frames: the warm-up canvas has drawn its shaders behind the splash
    requestAnimationFrame(() => requestAnimationFrame(() => SplashScreen.hideAsync().catch(() => {})));
  }, []);
  return (
    <GestureHandlerRootView style={styles.root}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, animation: 'fade', animationDuration: 400, contentStyle: { backgroundColor: TONE.cream } }}>
        <Stack.Screen name="scene/[id]" options={{ gestureEnabled: false }} />
        <Stack.Screen name="tutorial" options={{ gestureEnabled: false }} />
      </Stack>
      {lite ? null : <ShaderWarmup />}
      <QualityGuard />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: TONE.cream }, calm: { flex: 1, backgroundColor: TONE.cream, alignItems: 'center', justifyContent: 'center' } });
