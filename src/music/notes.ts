/** Notes, hauteurs et fréquences. Notation anglo-saxonne (A, Bb, C#…) pour les accords, noms français en complément. */

export type PitchClass = number; // 0 = C … 11 = B

const SHARP_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
const FLAT_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'] as const;
const FRENCH_NAMES = ['Do', 'Do♯', 'Ré', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'Si♭', 'Si'] as const;

const LETTER_PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export const ALL_ROOTS = SHARP_NAMES.map((_, pc) => pc);

export function mod12(n: number): PitchClass {
  return ((n % 12) + 12) % 12;
}

/** Lit une note (« A », « C# », « Bb », « F♯ »). Renvoie null si ce n'est pas une note. */
export function parseNote(name: string): PitchClass | null {
  const m = /^([A-Ga-g])([#♯b♭]?)$/.exec(name.trim());
  if (!m) return null;
  let pc = LETTER_PC[m[1]!.toUpperCase()]!;
  if (m[2] === '#' || m[2] === '♯') pc += 1;
  if (m[2] === 'b' || m[2] === '♭') pc -= 1;
  return mod12(pc);
}

export function noteName(pc: PitchClass, preferFlats = false): string {
  return (preferFlats ? FLAT_NAMES : SHARP_NAMES)[mod12(pc)]!;
}

export function frenchName(pc: PitchClass): string {
  return FRENCH_NAMES[mod12(pc)]!;
}

/** Fréquence d'une note MIDI (La 4 = 69 = 440 Hz). */
export function midiToFrequency(midi: number, a4 = 440): number {
  return a4 * 2 ** ((midi - 69) / 12);
}

/** Note MIDI la plus proche d'une fréquence, avec l'écart en cents. */
export function frequencyToMidi(freq: number, a4 = 440): { midi: number; cents: number } {
  const exact = 69 + 12 * Math.log2(freq / a4);
  const midi = Math.round(exact);
  return { midi, cents: (exact - midi) * 100 };
}

export function midiName(midi: number, preferFlats = false): string {
  return `${noteName(mod12(midi), preferFlats)}${Math.floor(midi / 12) - 1}`;
}

/** Tonalités qui s'écrivent avec des bémols. */
export function prefersFlats(pc: PitchClass, minor = false): boolean {
  const major = minor ? mod12(pc + 3) : pc;
  return [5, 10, 3, 8, 1, 6].includes(major);
}
