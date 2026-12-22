export const PICTURE = 230;
export const PICTURE_MIN = 120;
/** Space between the picture and the hint, and above plus below the pair. */
export const PICTURE_GAP = 16;
export const PICTURE_PAD = 12;

/** Side of the big picture for a middle area of this height with a hint this tall (0 = not measured yet). */
export function pictureSize(area: number, hint: number): number {
  if (!area) return PICTURE;
  return Math.max(PICTURE_MIN, Math.min(PICTURE, area - hint - PICTURE_GAP - 2 * PICTURE_PAD));
}
