/** Lissage des lectures du micro, en fonctions pures (testées) utilisées par l'accordeur. */

/** Médiane d'une liste de nombres (liste vide : null). */
export function median(values: readonly number[]): number | null {
  if (!values.length) return null;
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

/**
 * Garde les dernières fréquences fiables et rend leur médiane : une lecture aberrante isolée
 * (attaque du médiator, harmonique) ne fait pas sauter l'aiguille. Une note nettement différente
 * (plus d'un demi-ton) vide l'historique pour réagir tout de suite au changement de corde.
 */
export class PitchSmoother {
  private values: number[] = [];
  constructor(private readonly size = 5) {}

  push(freq: number): number {
    const current = median(this.values);
    if (current !== null && Math.abs(1200 * Math.log2(freq / current)) > 100) this.values = [];
    this.values.push(freq);
    if (this.values.length > this.size) this.values.shift();
    return median(this.values)!;
  }

  reset(): void {
    this.values = [];
  }
}

/** Bruit de fond estimé : 10e centile des niveaux récents (en dB), sur une fenêtre glissante. */
export class NoiseFloorTracker {
  private levels: number[] = [];
  constructor(private readonly size = 180) {}

  push(levelDb: number): void {
    this.levels.push(levelDb);
    if (this.levels.length > this.size) this.levels.shift();
  }

  get value(): number | null {
    if (this.levels.length < 20) return null;
    const s = [...this.levels].sort((a, b) => a - b);
    return s[Math.floor(s.length * 0.1)]!;
  }
}
