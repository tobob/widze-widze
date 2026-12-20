/** Season from a month index (0 = January), northern hemisphere. */
export type Season = 'winter' | 'spring' | 'summer' | 'autumn';

export function season(month: number): Season {
  if (month === 11 || month <= 1) return 'winter';
  if (month <= 4) return 'spring';
  if (month <= 7) return 'summer';
  return 'autumn';
}
