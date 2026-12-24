/** Accordages : notes MIDI des cordes à vide, de la 6e (grave) à la 1re (aiguë). */
export interface Tuning {
  id: 'standard' | 'drop-d' | 'demi-ton-bas' | 'drop-c';
  label: string;
  strings: readonly [number, number, number, number, number, number];
}

export const TUNINGS: readonly Tuning[] = [
  { id: 'standard', label: 'Standard (Mi La Ré Sol Si Mi)', strings: [40, 45, 50, 55, 59, 64] },
  { id: 'drop-d', label: 'Drop D (Ré La Ré Sol Si Mi)', strings: [38, 45, 50, 55, 59, 64] },
  { id: 'demi-ton-bas', label: 'Demi-ton plus bas (Mi♭ La♭ Ré♭ Sol♭ Si♭ Mi♭)', strings: [39, 44, 49, 54, 58, 63] },
  { id: 'drop-c', label: 'Drop C (Do Sol Do Fa La Ré)', strings: [36, 43, 48, 53, 57, 62] },
];

export const STANDARD = TUNINGS[0]!;

export function getTuning(id: Tuning['id']): Tuning {
  return TUNINGS.find((t) => t.id === id) ?? STANDARD;
}

/** Numéro de corde usuel (6 = Mi grave) à partir de l'index 0-5 (0 = Mi grave). */
export function stringNumber(index: number): number {
  return 6 - index;
}
