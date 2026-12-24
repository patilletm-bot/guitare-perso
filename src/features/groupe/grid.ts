import type { Song, SongSection } from '../../data/types';
import { isChord } from '../../music/chords';

/** Une mesure de la grille : 1 à 4 accords répartis à parts égales sur la mesure. */
export interface GridBar {
  section: string;
  chords: string[];
}

export type Meter = '4/4' | '6/8';
export type Style = 'rock' | 'punk' | 'ballade' | 'metal' | 'ternaire';

export const STYLE_LABELS: Record<Style, string> = {
  rock: 'Rock (↓ ↓↑ ↑↓↑)',
  punk: 'Punk (croches, tout vers le bas)',
  ballade: 'Ballade (↓ ↓↑ ↑↓↑, tempo lent)',
  metal: 'Metal (croches étouffées, vers le bas)',
  ternaire: 'Ternaire 6/8 (↓ ↑↓ ↑)',
};

function chordTokens(text: string): string[] {
  return text.split(/\s+/).filter((t) => t && isChord(t));
}

/**
 * Grille jouable à partir des sections : une ligne « | A | B C | » donne une mesure par case ;
 * une ligne d'accords au-dessus des paroles donne une mesure par accord.
 */
export function buildGrid(sections: SongSection[]): { name: string; bars: GridBar[] }[] {
  const out: { name: string; bars: GridBar[] }[] = [];
  sections.forEach((s, si) => {
    const name = s.name || (si === 0 ? 'Début' : `Partie ${si + 1}`);
    const bars: GridBar[] = [];
    for (const l of s.lines) {
      if (l.kind !== 'chords') continue;
      if (l.text.includes('|')) {
        for (const cell of l.text.split('|')) {
          const chords = chordTokens(cell).slice(0, 4);
          if (chords.length) bars.push({ section: name, chords });
          // « % » : on rejoue la mesure précédente.
          else if (cell.trim() === '%' && bars.length) bars.push(bars.at(-1)!);
        }
      } else {
        for (const c of chordTokens(l.text)) bars.push({ section: name, chords: [c] });
      }
    }
    if (bars.length) out.push({ name, bars });
  });
  return out;
}

/** Accord joué à un temps donné de la mesure. */
export function chordAt(bar: GridBar, beat: number, beatsPerBar: number): string {
  const n = bar.chords.length;
  return bar.chords[Math.min(n - 1, Math.floor((beat * n) / beatsPerBar))]!;
}

/** Style et mesure proposés d'après la fiche (étiquettes, notes, tempo). */
export function suggestFeel(song: Pick<Song, 'tags' | 'notes' | 'workTempo' | 'originalTempo'>): { style: Style; meter: Meter } {
  const text = `${song.tags.join(' ')} ${song.notes}`.toLowerCase();
  if (/6\/8|12\/8|ternaire/.test(text)) return { style: 'ternaire', meter: '6/8' };
  if (/ballade|arpège/.test(text)) return { style: 'ballade', meter: '4/4' };
  if (/punk/.test(text) || (song.originalTempo ?? 0) >= 160) return { style: 'punk', meter: '4/4' };
  if (/metal/.test(text)) return { style: 'metal', meter: '4/4' };
  return { style: 'rock', meter: '4/4' };
}

export function meterOf(style: Style): Meter {
  return style === 'ternaire' ? '6/8' : '4/4';
}

/** Temps (pulsations) par mesure : 4 en 4/4, 2 temps pointés en 6/8. */
export function beatsPerBar(meter: Meter): number {
  return meter === '6/8' ? 2 : 4;
}

/** Pas de la grille rythmique par mesure : doubles croches en 4/4, croches en 6/8. */
export function stepsPerBar(meter: Meter): number {
  return meter === '6/8' ? 6 : 16;
}

/** Durée d'un pas en secondes. En 6/8, le tempo compte la noire pointée (3 croches). */
export function stepSeconds(bpm: number, meter: Meter): number {
  return meter === '6/8' ? 60 / bpm / 3 : 60 / bpm / 4;
}

/**
 * Position d'un pas global (décompte d'une mesure compris) dans la grille.
 * bar = -1 pendant le décompte ; null quand la grille est finie (sans boucle).
 */
export function positionOf(globalStep: number, perBar: number, barCount: number, loop: boolean): { bar: number; step: number } | null {
  if (globalStep < perBar) return { bar: -1, step: globalStep };
  const g = globalStep - perBar;
  const bar = Math.floor(g / perBar);
  if (bar >= barCount && !loop) return null;
  return { bar: barCount ? bar % barCount : 0, step: g % perBar };
}
