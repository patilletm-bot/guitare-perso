import { describe, expect, it } from 'vitest';
import { summarizeCalibration } from './calibration';

describe('étalonnage', () => {
  it('bruit de fond médian et niveau des attaques', () => {
    const s = summarizeCalibration([-62, -60, -61, -59, -90], [-61, -40, -25, -22, -20, -30, -35, -45, -60, -21])!;
    expect(s.noiseFloorDb).toBe(-61);
    expect(s.inputLevelDb).toBe(-20);
    expect(s.quality).toBe('excellent');
  });
  it('marge faible : conseil concret', () => {
    const s = summarizeCalibration([-50, -50], [-36, -36, -36])!;
    expect(s.quality).toBe('limite');
    expect(s.advice).toContain('rapproche');
  });
  it('rien entendu : pas d’étalonnage', () => {
    expect(summarizeCalibration([-50], [-49, -48])).toBeNull();
    expect(summarizeCalibration([], [-20])).toBeNull();
  });
});
