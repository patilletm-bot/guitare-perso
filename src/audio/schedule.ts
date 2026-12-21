/** Calcul pur des clics du métronome, indépendant du navigateur (testé). */

export type TickKind = 'bar' | 'beat' | 'sub';

export interface Tick {
  index: number;
  time: number;
  kind: TickKind;
}

export interface MetronomeSettings {
  bpm: number;
  beatsPerBar: number;
  subdivision: number;
  accent: boolean;
}

export const MIN_BPM = 30;
export const MAX_BPM = 260;

export function clampBpm(bpm: number): number {
  return Math.round(Math.max(MIN_BPM, Math.min(MAX_BPM, bpm)));
}

export function tickInterval(s: MetronomeSettings): number {
  return 60 / s.bpm / s.subdivision;
}

export function tickKind(index: number, s: MetronomeSettings): TickKind {
  if (index % s.subdivision !== 0) return 'sub';
  const beat = Math.floor(index / s.subdivision);
  return s.accent && beat % s.beatsPerBar === 0 ? 'bar' : 'beat';
}

/**
 * Clics à programmer entre `from` (inclus) et `until` (exclus), à partir du clic `nextIndex`
 * prévu à `nextTime`. Les horaires sont calculés depuis l'origine pour ne jamais dériver.
 */
export function ticksUntil(origin: number, nextIndex: number, until: number, s: MetronomeSettings): Tick[] {
  const step = tickInterval(s);
  const out: Tick[] = [];
  for (let i = nextIndex; ; i++) {
    const time = origin + i * step;
    if (time >= until) break;
    out.push({ index: i, time, kind: tickKind(i, s) });
  }
  return out;
}

/** Tap tempo : moyenne des derniers intervalles, en ignorant une pause de plus de 2 secondes. */
export function tapTempo(taps: number[]): number | null {
  const recent: number[] = [];
  for (let i = taps.length - 1; i > 0 && recent.length < 6; i--) {
    const gap = taps[i]! - taps[i - 1]!;
    if (gap > 2000 || gap <= 0) break;
    recent.push(gap);
  }
  if (!recent.length) return null;
  const avg = recent.reduce((a, b) => a + b, 0) / recent.length;
  return clampBpm(60000 / avg);
}
