/** Pure rules for the two quality levels (docs: studio CLAUDE.md "Słabsze urządzenia"). Only the dressing changes in `lite`, never what the child can do. */
export type Quality = 'full' | 'lite';
export type PerfMode = 'auto' | 'lite';

/** Below this the device is treated as weak from the first start (2-3 GB phones and tablets). */
export const LITE_MEMORY_BYTES = 3.4e9;
/** Android 8.1 and older. */
export const LITE_ANDROID_API = 28;
/** The frame guard switches to lite below this average. */
export const MIN_FPS = 40;

export function hardwareIsWeak(d: { totalMemory: number | null; androidApi: number | null }): boolean {
  if (d.totalMemory !== null && d.totalMemory > 0 && d.totalMemory < LITE_MEMORY_BYTES) return true;
  return d.androidApi !== null && d.androidApi < LITE_ANDROID_API;
}

export function framesAreSlow(frames: number, ms: number): boolean {
  // runs on the UI thread inside the frame callback: without this directive the release build aborts
  'worklet';
  return ms >= 1000 && (frames * 1000) / ms < MIN_FPS;
}

export function qualityFor(mode: PerfMode, autoLite: boolean, weakHardware: boolean): Quality {
  return mode === 'lite' || autoLite || weakHardware ? 'lite' : 'full';
}
