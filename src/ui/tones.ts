/** Teintes de l'appli, inspirées des finitions de guitares électriques. Les valeurs sont dans global.css ([data-tone]). */
export const TONES = ['fiesta', 'surf', 'daphne', 'butter', 'shell', 'cream'] as const;
export type Tone = (typeof TONES)[number];

/** Nombre stable tiré d'un texte : un même artiste garde toujours la même pochette. */
export function hashText(text: string): number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.codePointAt(0)!, 16777619);
  h ^= h >>> 15;
  return h >>> 0;
}
