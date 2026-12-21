import { describe, expect, it } from 'vitest';
import { clampBpm, tapTempo, tickKind, ticksUntil } from './schedule';
import { synthesizePluck } from './pluck';

const s = { bpm: 120, beatsPerBar: 4, subdivision: 1, accent: true };

describe('métronome', () => {
  it('programme les clics à intervalles exacts depuis l’origine, sans dérive', () => {
    const ticks = ticksUntil(10, 0, 12.01, s);
    expect(ticks.map((t) => t.time)).toEqual([10, 10.5, 11, 11.5, 12]);
    // Reprise par paquets successifs : mêmes horaires que d'un seul tenant.
    const a = ticksUntil(10, 0, 100.3, s);
    const b: number[] = [];
    let next = 0;
    for (let until = 10.1; until < 100.3; until += 0.025) {
      for (const t of ticksUntil(10, next, until, s)) { b.push(t.time); next = t.index + 1; }
    }
    expect(b).toEqual(a.map((t) => t.time).slice(0, b.length));
    expect(b.at(-1)! - 10).toBeCloseTo((b.length - 1) * 0.5, 9);
  });

  it('accentue le premier temps et distingue les subdivisions', () => {
    const sub = { ...s, subdivision: 2 };
    expect([0, 1, 2, 3, 8].map((i) => tickKind(i, sub))).toEqual(['bar', 'sub', 'beat', 'sub', 'bar']);
    expect(tickKind(0, { ...s, accent: false })).toBe('beat');
  });

  it('borne le tempo et calcule le tap tempo', () => {
    expect(clampBpm(10)).toBe(30);
    expect(clampBpm(999)).toBe(260);
    expect(tapTempo([0, 500, 1000, 1500])).toBe(120);
    expect(tapTempo([0, 500, 4000, 4750, 5500])).toBe(80);
    expect(tapTempo([0])).toBeNull();
  });
});

describe('corde synthétisée', () => {
  it('a la bonne hauteur et décroît', () => {
    let seed = 1;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const sr = 48000;
    const freq = 110;
    const out = synthesizePluck(freq, sr, 1, rand);
    // Autocorrélation : le pic doit tomber sur la période de 110 Hz.
    const start = 4000, n = 4000;
    let best = 0, bestLag = 0;
    for (let lag = 200; lag < 1000; lag++) {
      let sum = 0;
      for (let i = start; i < start + n; i++) sum += out[i]! * out[i + lag]!;
      if (sum > best) { best = sum; bestLag = lag; }
    }
    expect(sr / bestLag).toBeCloseTo(freq, -0.5);
    const energy = (a: number, b: number) => out.slice(a, b).reduce((x, v) => x + v * v, 0);
    expect(energy(40000, 44000)).toBeLessThan(energy(1000, 5000) / 4);
  });
});
