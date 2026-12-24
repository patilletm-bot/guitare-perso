import { parseChord } from '../../music/chords';
import { chordAt, stepsPerBar, meterOf, type GridBar, type Style } from './grid';

export type Strum = 'D' | 'U' | null;

export interface Pattern {
  kick: number[];
  snare: number[];
  hat: number[];
  /** Coups de basse (pas de la mesure). */
  bass: number[];
  /** Coups de médiator conseillés : ↓ (D) ou ↑ (U), un par pas. */
  strum: Strum[];
}

function steps(n: number, hits: Record<number, number>): number[] {
  return Array.from({ length: n }, (_, i) => hits[i] ?? 0);
}
const every = (n: number, k: number, v = 1): Record<number, number> => Object.fromEntries(Array.from({ length: n / k }, (_, i) => [i * k, v]));

function strums(n: number, map: Record<number, 'D' | 'U'>): Strum[] {
  return Array.from({ length: n }, (_, i) => map[i] ?? null);
}

/** Motifs par style. 4/4 : 16 doubles croches ; 6/8 : 6 croches. Valeurs = intensité 0 à 1. */
export const PATTERNS: Record<Style, Pattern> = {
  rock: {
    kick: steps(16, { 0: 1, 8: 0.9, 10: 0.7 }),
    snare: steps(16, { 4: 1, 12: 1 }),
    hat: steps(16, { ...every(16, 2, 0.5), 0: 0.8, 4: 0.7, 8: 0.7, 12: 0.7 }),
    bass: [0, 2, 4, 6, 8, 10, 12, 14],
    strum: strums(16, { 0: 'D', 4: 'D', 6: 'U', 10: 'U', 12: 'D', 14: 'U' }),
  },
  punk: {
    kick: steps(16, { 0: 1, 4: 0.6, 8: 1, 12: 0.6 }),
    snare: steps(16, { 4: 1, 12: 1 }),
    hat: steps(16, every(16, 2, 0.6)),
    bass: [0, 2, 4, 6, 8, 10, 12, 14],
    strum: strums(16, { 0: 'D', 2: 'D', 4: 'D', 6: 'D', 8: 'D', 10: 'D', 12: 'D', 14: 'D' }),
  },
  ballade: {
    kick: steps(16, { 0: 0.9, 10: 0.6 }),
    snare: steps(16, { 8: 0.8 }),
    hat: steps(16, every(16, 4, 0.45)),
    bass: [0, 8],
    strum: strums(16, { 0: 'D', 4: 'D', 6: 'U', 10: 'U', 12: 'D', 14: 'U' }),
  },
  metal: {
    kick: steps(16, every(16, 1, 0.75)),
    snare: steps(16, { 4: 1, 12: 1 }),
    hat: steps(16, every(16, 4, 0.6)),
    bass: [0, 2, 4, 6, 8, 10, 12, 14],
    strum: strums(16, { 0: 'D', 2: 'D', 4: 'D', 6: 'D', 8: 'D', 10: 'D', 12: 'D', 14: 'D' }),
  },
  ternaire: {
    kick: steps(6, { 0: 1 }),
    snare: steps(6, { 3: 0.9 }),
    hat: steps(6, every(6, 1, 0.45)),
    bass: [0, 3],
    strum: strums(6, { 0: 'D', 2: 'U', 3: 'D', 5: 'U' }),
  },
};

/** Note de basse (MIDI, entre Mi1 et Ré#2) : la basse de l'accord, sinon sa fondamentale. */
export function bassMidi(symbol: string): number | null {
  const c = parseChord(symbol);
  if (!c) return null;
  const pc = c.bass ?? c.root;
  return 28 + ((pc - 4 + 12) % 12);
}

export type Instrument = 'kick' | 'snare' | 'hat' | 'bass' | 'count';

export interface BandEvent {
  /** Index global du pas (depuis le début, décompte compris). */
  step: number;
  inst: Instrument;
  velocity: number;
  midi?: number;
}

/** Événements d'une mesure de la grille. */
export function barEvents(style: Style, bar: GridBar, firstStep: number): BandEvent[] {
  const p = PATTERNS[style];
  const n = stepsPerBar(meterOf(style));
  const beats = n === 6 ? 2 : 4;
  const stepsPerBeat = n / beats;
  const out: BandEvent[] = [];
  for (let i = 0; i < n; i++) {
    const step = firstStep + i;
    if (p.kick[i]) out.push({ step, inst: 'kick', velocity: p.kick[i]! });
    if (p.snare[i]) out.push({ step, inst: 'snare', velocity: p.snare[i]! });
    if (p.hat[i]) out.push({ step, inst: 'hat', velocity: p.hat[i]! });
    if (p.bass.includes(i)) {
      const midi = bassMidi(chordAt(bar, Math.floor(i / stepsPerBeat), beats));
      if (midi !== null) out.push({ step, inst: 'bass', velocity: i === 0 ? 1 : 0.8, midi });
    }
  }
  return out;
}

/** Décompte : une mesure de baguettes sur les temps. */
export function countInEvents(style: Style): BandEvent[] {
  const n = stepsPerBar(meterOf(style));
  const per = n === 6 ? 3 : 4;
  return Array.from({ length: n / per }, (_, i) => ({ step: i * per, inst: 'count' as const, velocity: i === 0 ? 1 : 0.7 }));
}
