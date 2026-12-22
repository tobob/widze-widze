/**
 * The app's quality level. `useQuality()` is what the dressing asks; nothing asks for a device model.
 * Three ways into lite: the hardware (memory, old Android), the frame guard (measured once at start, remembered),
 * a memory warning; and the grown-ups' "battery saver" switch.
 */
import * as Device from 'expo-device';
import { usePathname } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { useFrameCallback, useSharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { framesAreSlow, hardwareIsWeak, qualityFor, type Quality } from './tier';

import { updateSettings, useSettings } from '@/storage/store';

const WEAK = hardwareIsWeak({ totalMemory: Device.totalMemory, androidApi: Platform.OS === 'android' ? Device.platformApiLevel : null });
/** Simulators and debug builds are slow for reasons of their own: never judge them. */
const MEASURABLE = Device.isDevice && !__DEV__;
const WARMUP_MS = 1500;
const SAMPLE_MS = 4000;

export function useQuality(): Quality {
  const { perfMode, autoLite } = useSettings();
  return qualityFor(perfMode, autoLite, WEAK);
}

/** Counts UI-thread frames for a few seconds in the first scene of a launch (the heaviest screen), once per launch. */
function FrameSample({ onDone }: { onDone: (slow: boolean) => void }) {
  const frames = useSharedValue(0);
  const from = useSharedValue(0);
  const done = useSharedValue(false);
  useFrameCallback((f) => {
    const t = f.timeSinceFirstFrame;
    if (done.get() || t < WARMUP_MS) return;
    if (!from.get()) {
      from.set(t);
      return;
    }
    frames.set(frames.get() + 1);
    const ms = t - from.get();
    if (ms >= SAMPLE_MS) {
      done.set(true);
      scheduleOnRN(onDone, framesAreSlow(frames.get(), ms));
    }
  });
  return null;
}

/** Mount once, at the root. */
export function QualityGuard() {
  const quality = useQuality();
  // the start screen and the guide are light: a slow device only shows itself in a scene
  const inScene = usePathname().startsWith('/scene/');
  const [sampled, setSampled] = useState(false);
  const [active, setActive] = useState(AppState.currentState === 'active');
  useEffect(() => {
    const state = AppState.addEventListener('change', (s) => setActive(s === 'active'));
    const memory = AppState.addEventListener('memoryWarning', () => updateSettings({ autoLite: true }));
    return () => {
      state.remove();
      memory.remove();
    };
  }, []);
  if (!MEASURABLE || sampled || !active || !inScene || quality === 'lite') return null;
  return (
    <FrameSample
      onDone={(slow) => {
        setSampled(true);
        if (slow) updateSettings({ autoLite: true });
      }}
    />
  );
}
