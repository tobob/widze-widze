import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { initSound } from '@/audio/sound';
import { TONE } from '@/constants/ui';

SplashScreen.preventAutoHideAsync().catch(() => {});
SplashScreen.setOptions({ duration: 500, fade: true });

export default function RootLayout() {
  useEffect(() => {
    initSound();
    SplashScreen.hideAsync().catch(() => {});
  }, []);
  return (
    <GestureHandlerRootView style={styles.root}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, animation: 'fade', animationDuration: 400, contentStyle: { backgroundColor: TONE.cream } }}>
        <Stack.Screen name="scene/[id]" options={{ gestureEnabled: false }} />
        <Stack.Screen name="tutorial" options={{ gestureEnabled: false }} />
      </Stack>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: TONE.cream } });
