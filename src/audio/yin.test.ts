import { describe, expect, it } from 'vitest';
import { detectPitch, rms } from './yin';
import { synthesizePluck } from './pluck';
import { midiToFrequency } from '../music/notes';
import { centsBetween, nearestString, readTuner, signalIssues, tuningAdvice } from '../music/tuner';
import { STANDARD, getTuning } from '../music/tunings';

const SR = 48000;
const N = 4096;

function seeded(seed = 7) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function sine(freq: number, harmonics = [1], noise = 0, rand = seeded()): Float32Array {
  const out = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    let v = 0;
    harmonics.forEach((a, h) => (v += a * Math.sin((2 * Math.PI * freq * (h + 1) * i) / SR)));
    out[i] = v * 0.3 + (rand() * 2 - 1) * noise;
  }
  return out;
}

describe('détection de hauteur (YIN)', () => {
  it.each(STANDARD.strings.map((m, i) => [6 - i, m] as const))('corde %i en son pur : à moins de 2 cents', (_, midi) => {
    const r = detectPitch(sine(midiToFrequency(midi)), SR)!;
    expect(Math.abs(centsBetween(r.freq, midi))).toBeLessThan(2);
    expect(r.confidence).toBeGreaterThan(0.95);
  });

  it.each(STANDARD.strings.map((m, i) => [6 - i, m] as const))('corde %i, son riche en harmoniques et bruit : pas d’erreur d’octave', (_, midi) => {
    // Harmonique 2 plus forte que la fondamentale, comme souvent sur un micro chevalet.
    const r = detectPitch(sine(midiToFrequency(midi), [0.6, 1, 0.5, 0.3, 0.2], 0.03), SR)!;
    expect(Math.abs(centsBetween(r.freq, midi))).toBeLessThan(5);
  });

  it.each(STANDARD.strings.map((m, i) => [6 - i, m] as const))('corde %i, corde pincée synthétisée', (_, midi) => {
    const pluck = synthesizePluck(midiToFrequency(midi), SR, 0.5, seeded(3));
    const r = detectPitch(pluck.slice(4000, 4000 + N), SR)!;
    // Karplus-Strong arrondit la période à l'échantillon : tolérance plus large dans l'aigu.
    expect(Math.abs(centsBetween(r.freq, midi))).toBeLessThan(midi > 60 ? 25 : 10);
    expect(r.confidence).toBeGreaterThan(0.85);
  });

  it('bruit seul : confiance faible ou pas de résultat', () => {
    const rand = seeded(11);
    const noise = new Float32Array(N).map(() => rand() * 2 - 1);
    const r = detectPitch(noise, SR);
    expect(r === null || r.confidence < 0.85).toBe(true);
  });

  it('silence : pas de résultat exploitable', () => {
    const r = detectPitch(new Float32Array(N), SR);
    expect(r === null || r.confidence < 0.85).toBe(true);
    expect(rms(new Float32Array(N))).toBe(0);
  });
});

describe('accordeur', () => {
  it('trouve la corde visée en automatique et donne l’écart', () => {
    const r = readTuner(midiToFrequency(45) * 2 ** (-20 / 1200), STANDARD, null);
    expect(r.target.stringIndex).toBe(1);
    expect(r.cents).toBeCloseTo(-20, 5);
    expect(r.verdict).toBe('trop-bas');
    expect(tuningAdvice(r)).toMatch(/tends/);
  });
  it('corde imposée : grosse erreur signalée comme mauvaise corde probable', () => {
    const r = readTuner(midiToFrequency(50), STANDARD, 0);
    expect(r.cents).toBeCloseTo(1000, 3);
    expect(tuningAdvice(r)).toMatch(/bonne corde|corde jouée/);
  });
  it('juste à ±5 cents ; drop D et demi-ton plus bas', () => {
    expect(readTuner(midiToFrequency(64) * 2 ** (4 / 1200), STANDARD, null).verdict).toBe('juste');
    expect(nearestString(midiToFrequency(38), getTuning('drop-d')).stringIndex).toBe(0);
    expect(nearestString(midiToFrequency(36), getTuning('drop-c')).stringIndex).toBe(0);
    expect(readTuner(midiToFrequency(36), getTuning('drop-c'), null).verdict).toBe('juste');
    expect(readTuner(midiToFrequency(63), getTuning('demi-ton-bas'), null).verdict).toBe('juste');
  });
  it('propose des causes ordonnées quand le signal est mauvais', () => {
    expect(signalIssues(-60, null, null)[0]!.cause).toMatch(/trop faible/);
    expect(signalIssues(-20, 0.5, -60).map((i) => i.cause)[0]).toMatch(/Plusieurs cordes/);
    expect(signalIssues(-20, 0.98, -60)).toEqual([]);
  });
});
