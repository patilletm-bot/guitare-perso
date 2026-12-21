import { describe, expect, it } from 'vitest';
import { StringListener, type StringVerdict } from './stringListener';
import { frames, renderEvents, type SignalEvent } from './testSignals';

const SR = 48000;
// La majeur (x02220) en accordage standard : cordes 5 à 1.
const A_CHORD = [45, 52, 57, 61, 64];

function check(signal: Float32Array, expected: number[], noiseFloorDb = -60): StringVerdict[] {
  const out: StringVerdict[] = [];
  let listener = new StringListener({ sampleRate: SR, expectedMidi: expected[0]!, noiseFloorDb, timeoutMs: 2500 });
  for (const f of frames(signal, SR)) {
    const v = listener.push(f);
    if (!v) continue;
    out.push(v);
    if (out.length === expected.length) break;
    listener = new StringListener({ sampleRate: SR, expectedMidi: expected[out.length]!, noiseFloorDb, timeoutMs: 2500, ringingMidis: expected.slice(0, out.length) });
  }
  return out;
}

const arpeggio = (kinds: (SignalEvent['kind'] | 'skip' | number)[], gap = 1): SignalEvent[] =>
  kinds.flatMap((k, i) => (k === 'skip' ? [] : [{ at: 0.5 + i * gap, midi: typeof k === 'number' ? k : A_CHORD[i]!, kind: typeof k === 'number' ? 'pluck' as const : k }]));

describe('vérification d’accord corde par corde', () => {
  it('accord propre : les cinq cordes sont justes, même quand les précédentes sonnent encore', () => {
    const v = check(renderEvents(arpeggio(['pluck', 'pluck', 'pluck', 'pluck', 'pluck']), 6), A_CHORD);
    expect(v.map((x) => x.result)).toEqual(['juste', 'juste', 'juste', 'juste', 'juste']);
    for (const x of v) expect(Math.abs(x.cents!)).toBeLessThan(15);
  });
  it('une corde étouffée exprès est identifiée', () => {
    const v = check(renderEvents(arpeggio(['pluck', 'pluck', 'mute', 'pluck', 'pluck']), 6), A_CHORD);
    expect(v.map((x) => x.result)).toEqual(['juste', 'juste', 'etouffee', 'juste', 'juste']);
  });
  it('mauvaise case : note fausse avec l’écart', () => {
    const v = check(renderEvents(arpeggio(['pluck', 'pluck', 58, 'pluck', 'pluck']), 6), A_CHORD);
    expect(v[2]).toMatchObject({ result: 'fausse', heardMidi: 58 });
    expect(v[2]!.cents!).toBeGreaterThan(80);
  });
  it('corde non jouée : manquante après le délai', () => {
    const v = check(renderEvents(arpeggio(['pluck', 'skip', 'skip', 'skip', 'skip']), 6), A_CHORD);
    expect(v[0]!.result).toBe('juste');
    expect(v[1]!.result).toBe('manquante');
  });
  it('cordes de plus en plus faibles sous les précédentes qui sonnent : verdicts justes ou incertains, jamais faux', () => {
    for (const seed of [1, 2, 3]) {
      const ev = A_CHORD.map((midi, i) => ({ at: 0.5 + i * 0.8, midi, kind: i === 1 ? ('mute' as const) : ('pluck' as const), gain: [1, 0.7, 0.6, 0.5, 0.45][i] }));
      const v = check(renderEvents(ev, 6, SR, 0.004, seed), A_CHORD, -50);
      expect(v[1]!.result).toBe('etouffee');
      for (const x of [v[0], v[2], v[3], v[4]]) expect(['juste', 'incertaine']).toContain(x!.result);
    }
  });
  it('guitare désaccordée de 35 cents : toutes les cordes sont fausses du même côté', () => {
    const v = check(renderEvents(A_CHORD.map((m, i) => ({ at: 0.5 + i * 0.8, midi: m - 0.35, kind: 'pluck' as const })), 6, SR, 0.003, 9), A_CHORD);
    for (const x of v) {
      expect(x.result).toBe('fausse');
      expect(x.cents!).toBeLessThan(-25);
    }
  });
});
