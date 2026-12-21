import { frequencyToMidi, midiName, midiToFrequency, mod12, noteName, frenchName } from './notes';
import type { Tuning } from './tunings';

export const IN_TUNE_CENTS = 5;
export const MIN_CONFIDENCE = 0.85;

export interface TunerTarget {
  stringIndex: number;
  midi: number;
}

export interface TunerReading {
  freq: number;
  /** Note chromatique la plus proche. */
  noteMidi: number;
  noteCents: number;
  /** Corde visée (choisie ou détectée) et écart à sa note. */
  target: TunerTarget;
  cents: number;
  verdict: 'juste' | 'trop-bas' | 'trop-haut';
}

/** Corde la plus proche en demi-tons (en mode automatique). */
export function nearestString(freq: number, tuning: Tuning): TunerTarget {
  const exact = 69 + 12 * Math.log2(freq / 440);
  let best = 0;
  tuning.strings.forEach((m, i) => {
    if (Math.abs(m - exact) < Math.abs(tuning.strings[best]! - exact)) best = i;
  });
  return { stringIndex: best, midi: tuning.strings[best]! };
}

export function centsBetween(freq: number, midi: number): number {
  return 1200 * Math.log2(freq / midiToFrequency(midi));
}

export function readTuner(freq: number, tuning: Tuning, fixedString: number | null): TunerReading {
  const { midi, cents } = frequencyToMidi(freq);
  const target = fixedString === null ? nearestString(freq, tuning) : { stringIndex: fixedString, midi: tuning.strings[fixedString]! };
  const c = centsBetween(freq, target.midi);
  return {
    freq,
    noteMidi: midi,
    noteCents: cents,
    target,
    cents: c,
    verdict: Math.abs(c) <= IN_TUNE_CENTS ? 'juste' : c < 0 ? 'trop-bas' : 'trop-haut',
  };
}

export function stringLabel(tuning: Tuning, i: number): string {
  const m = tuning.strings[i]!;
  return `Corde ${6 - i} · ${noteName(mod12(m), tuning.id === 'demi-ton-bas')} (${frenchName(mod12(m))}) · ${midiName(m, tuning.id === 'demi-ton-bas')}`;
}

/** Conseil concret selon l'écart. Les grosses erreurs (> 1 demi-ton) signalent souvent la mauvaise corde. */
export function tuningAdvice(r: TunerReading): string {
  const abs = Math.abs(r.cents);
  if (r.verdict === 'juste') return 'Juste. Passe à la corde suivante.';
  if (abs > 150) return r.cents < 0
    ? 'Très en dessous : vérifie que tu joues la bonne corde, puis tends-la progressivement.'
    : 'Très au-dessus : vérifie la corde jouée. Si c’est la bonne, détends-la nettement puis remonte doucement.';
  if (r.cents < 0) return abs > 30 ? 'Trop bas : tends la corde (un quart de tour).' : 'Un peu bas : tends très légèrement.';
  return abs > 30 ? 'Trop haut : détends la corde sous la note, puis remonte vers elle.' : 'Un peu haut : détends légèrement puis remonte vers la note.';
}

export interface SignalIssue {
  cause: string;
  fix: string;
}

/** Causes probables quand le signal ne permet pas une lecture fiable, de la plus à la moins fréquente. */
export function signalIssues(levelDb: number, confidence: number | null, noiseFloorDb: number | null): SignalIssue[] {
  const out: SignalIssue[] = [];
  if (levelDb < -50) out.push({ cause: 'Son trop faible pour le micro du téléphone.', fix: 'Rapproche le téléphone du haut-parleur de l’ampli ou monte un peu le volume. Une électrique débranchée est très peu audible.' });
  if (confidence !== null && confidence < MIN_CONFIDENCE) {
    out.push({ cause: 'Plusieurs cordes sonnent en même temps.', fix: 'Joue une seule corde et pose la main droite sur les autres.' });
    out.push({ cause: 'Son saturé ou avec effets.', fix: 'Passe sur le canal clair, sans distorsion ni chorus.' });
    out.push({ cause: 'Bruit ambiant (voix, télé, ventilateur).', fix: 'Fais une pause sonore ou éloigne-toi de la source de bruit.' });
  }
  if (noiseFloorDb !== null && levelDb - noiseFloorDb < 12) out.push({ cause: 'Le son de la guitare dépasse à peine le bruit de fond.', fix: 'Attaque la corde un peu plus fort ou rapproche-toi de l’ampli.' });
  return out;
}
