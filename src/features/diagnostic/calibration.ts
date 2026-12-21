import { median } from '../../audio/pitchTracker';

export interface CalibrationSummary {
  noiseFloorDb: number;
  inputLevelDb: number;
  /** Écart entre la guitare et le silence, en dB. */
  marginDb: number;
  quality: 'excellent' | 'bon' | 'limite' | 'insuffisant';
  advice: string;
}

/**
 * Bruit de fond = médiane des niveaux pendant le silence.
 * Niveau de la guitare = 90e centile des niveaux pendant le jeu (les attaques), s'il dépasse nettement le silence.
 * Rend null si aucune note n'a été entendue.
 */
export function summarizeCalibration(silence: readonly number[], playing: readonly number[]): CalibrationSummary | null {
  const floor = median(silence);
  if (floor === null || playing.length === 0) return null;
  const sorted = [...playing].sort((a, b) => a - b);
  const input = sorted[Math.floor(sorted.length * 0.9)]!;
  const margin = input - floor;
  if (margin < 6) return null;
  const quality = margin >= 30 ? 'excellent' : margin >= 20 ? 'bon' : margin >= 12 ? 'limite' : 'insuffisant';
  const advice = {
    excellent: 'Conditions idéales : les vérifications seront fiables.',
    bon: 'Bonnes conditions : les vérifications seront fiables.',
    limite: 'Ça peut marcher, mais rapproche le téléphone du haut-parleur ou monte un peu le volume pour des verdicts plus sûrs.',
    insuffisant: 'La guitare dépasse à peine le bruit de la pièce : rapproche le téléphone du haut-parleur, monte le volume ou coupe la source de bruit, puis recommence.',
  }[quality];
  return { noiseFloorDb: Math.round(floor * 10) / 10, inputLevelDb: Math.round(input * 10) / 10, marginDb: Math.round(margin), quality, advice };
}
