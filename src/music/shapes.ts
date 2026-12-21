import { mod12, type PitchClass } from './notes';

/** Notes MIDI jouées par une forme d'accord (cordes étouffées exclues), de la plus grave à la plus aiguë. */
export function shapeMidis(frets: readonly number[], openStrings: readonly number[]): number[] {
  const out: number[] = [];
  frets.forEach((f, i) => {
    if (f >= 0) out.push(openStrings[i]! + f);
  });
  return out;
}

export function shapePitchClasses(frets: readonly number[], openStrings: readonly number[]): PitchClass[] {
  return [...new Set(shapeMidis(frets, openStrings).map(mod12))];
}
