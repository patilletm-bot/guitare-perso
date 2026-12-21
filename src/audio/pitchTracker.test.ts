import { describe, expect, it } from 'vitest';
import { median, NoiseFloorTracker, PitchSmoother } from './pitchTracker';

describe('lissage du micro', () => {
  it('médiane', () => {
    expect(median([])).toBeNull();
    expect(median([3, 1, 2])).toBe(2);
    expect(median([4, 1, 2, 3])).toBe(2.5);
  });
  it('une lecture aberrante isolée ne fait pas sauter l’aiguille', () => {
    const s = new PitchSmoother(5);
    [110, 110.2, 109.9, 110.1].forEach((f) => s.push(f));
    expect(s.push(111.5)).toBeCloseTo(110.1, 1);
  });
  it('un changement de corde est suivi tout de suite', () => {
    const s = new PitchSmoother(5);
    [110, 110.2, 109.9].forEach((f) => s.push(f));
    expect(s.push(146.8)).toBe(146.8);
  });
  it('bruit de fond : 10e centile après assez de mesures', () => {
    const t = new NoiseFloorTracker(100);
    for (let i = 0; i < 10; i++) t.push(-70);
    expect(t.value).toBeNull();
    for (let i = 0; i < 90; i++) t.push(i < 20 ? -70 : -30);
    expect(t.value).toBe(-70);
  });
});
