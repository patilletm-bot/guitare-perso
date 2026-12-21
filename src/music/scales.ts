import { mod12, type PitchClass } from './notes';

export interface ScaleType {
  id: string;
  label: string;
  intervals: number[];
  degrees: string[];
}

export const SCALE_TYPES: readonly ScaleType[] = [
  { id: 'penta-mineure', label: 'Pentatonique mineure', intervals: [0, 3, 5, 7, 10], degrees: ['1', '♭3', '4', '5', '♭7'] },
  { id: 'penta-majeure', label: 'Pentatonique majeure', intervals: [0, 2, 4, 7, 9], degrees: ['1', '2', '3', '5', '6'] },
  { id: 'blues', label: 'Blues', intervals: [0, 3, 5, 6, 7, 10], degrees: ['1', '♭3', '4', '♭5', '5', '♭7'] },
  { id: 'majeure', label: 'Majeure', intervals: [0, 2, 4, 5, 7, 9, 11], degrees: ['1', '2', '3', '4', '5', '6', '7'] },
  { id: 'mineure', label: 'Mineure naturelle', intervals: [0, 2, 3, 5, 7, 8, 10], degrees: ['1', '2', '♭3', '4', '5', '♭6', '♭7'] },
];

export function getScaleType(id: string): ScaleType {
  return SCALE_TYPES.find((s) => s.id === id) ?? SCALE_TYPES[0]!;
}

export function scalePitchClasses(root: PitchClass, type: ScaleType): PitchClass[] {
  return type.intervals.map((i) => mod12(root + i));
}

export interface FretNote {
  string: number; // index 0 = corde grave
  fret: number;
  midi: number;
  pc: PitchClass;
  degree: string;
  isRoot: boolean;
}

/** Toutes les positions de la gamme sur le manche, de la case 0 à maxFret. */
export function scaleOnFretboard(root: PitchClass, type: ScaleType, openStrings: readonly number[], maxFret = 15): FretNote[] {
  const out: FretNote[] = [];
  openStrings.forEach((open, string) => {
    for (let fret = 0; fret <= maxFret; fret++) {
      const midi = open + fret;
      const interval = mod12(midi - root);
      const idx = type.intervals.indexOf(interval);
      if (idx >= 0) out.push({ string, fret, midi, pc: mod12(midi), degree: type.degrees[idx]!, isRoot: interval === 0 });
    }
  });
  return out;
}

/** Notes d'une montée de gamme sur une octave, à partir de la fondamentale la plus grave jouable. */
export function scaleAscending(rootMidi: number, type: ScaleType): number[] {
  return [...type.intervals.map((i) => rootMidi + i), rootMidi + 12];
}
