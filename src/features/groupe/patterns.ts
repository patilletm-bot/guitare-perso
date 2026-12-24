import type { Style } from './grid';

export type Strum = 'D' | 'U' | null;

export interface Pattern {
  /** Coups de médiator conseillés : ↓ (D) ou ↑ (U), un par pas. */
  strum: Strum[];
}

function strums(n: number, map: Record<number, 'D' | 'U'>): Strum[] {
  return Array.from({ length: n }, (_, i) => map[i] ?? null);
}

/** Motifs de grattage par style. 4/4 : 16 doubles croches ; 6/8 : 6 croches. */
export const PATTERNS: Record<Style, Pattern> = {
  rock: {
    strum: strums(16, { 0: 'D', 4: 'D', 6: 'U', 10: 'U', 12: 'D', 14: 'U' }),
  },
  punk: {
    strum: strums(16, { 0: 'D', 2: 'D', 4: 'D', 6: 'D', 8: 'D', 10: 'D', 12: 'D', 14: 'D' }),
  },
  ballade: {
    strum: strums(16, { 0: 'D', 4: 'D', 6: 'U', 10: 'U', 12: 'D', 14: 'U' }),
  },
  metal: {
    strum: strums(16, { 0: 'D', 2: 'D', 4: 'D', 6: 'D', 8: 'D', 10: 'D', 12: 'D', 14: 'D' }),
  },
  ternaire: {
    strum: strums(6, { 0: 'D', 2: 'U', 3: 'D', 5: 'U' }),
  },
};
