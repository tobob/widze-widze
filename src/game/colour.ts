/** Tiny colour helpers for palettes ("#RRGGBB"). */
const rgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** A grey sky (rain, fog): the channels are close together. */
export function isGrey(hex: string): boolean {
  const c = rgb(hex);
  return Math.max(...c) - Math.min(...c) < 40;
}

/** A dark sky (night, space): no clouds, no sun rays. */
export function isDark(hex: string): boolean {
  const [r, g, b] = rgb(hex);
  return r + g + b < 330;
}
