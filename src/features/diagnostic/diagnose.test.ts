import { describe, expect, it } from 'vitest';
import { getChord } from '../../content/chords';
import { STANDARD } from '../../music/tunings';
import { diagnose, type StringOutcome } from './diagnose';

const ok = (index: number): StringOutcome => ({ index, result: 'juste', cents: 3, heardMidi: null });

describe('diagnostics d’accord', () => {
  it('Bm7 : 4e corde à vide étouffée par l’index voisin', () => {
    const bm7 = getChord('Bm7')!; // x20202
    const d = diagnose(bm7, [ok(1), { index: 2, result: 'etouffee', cents: null, heardMidi: null }, ok(3), ok(4), ok(5)], STANDARD.strings);
    expect(d[0]).toMatchObject({ id: 'doigt-voisin', strings: [4] });
    expect(d[0]!.cause).toContain('l’index');
    expect(d[0]!.mini.steps.length).toBeGreaterThan(1);
  });
  it('barré : corde étouffée sous l’index', () => {
    const f = getChord('F')!;
    const d = diagnose(f, [0, 1, 2, 3, 4].map(ok).concat({ index: 5, result: 'etouffee', cents: null, heardMidi: null }), STANDARD.strings);
    expect(d[0]!.id).toBe('barre');
  });
  it('case pressée étouffée, corde à vide entendue, mauvaise case', () => {
    const a = getChord('A')!; // x02220
    const d = diagnose(a, [
      ok(1),
      { index: 2, result: 'etouffee', cents: null, heardMidi: null },
      { index: 3, result: 'fausse', cents: -200, heardMidi: 55 },
      { index: 4, result: 'fausse', cents: 100, heardMidi: 62 },
      ok(5),
    ], STANDARD.strings);
    expect(d.map((x) => x.id)).toEqual(['pression', 'pas-appuye', 'mauvaise-case']);
    expect(d[2]!.cause).toContain('case 3');
  });
  it('désaccord global en premier, sans accuser les doigts', () => {
    const a = getChord('A')!;
    const d = diagnose(a, [1, 2, 3, 4, 5].map((index) => ({ index, result: 'fausse' as const, cents: -32, heardMidi: null })), STANDARD.strings);
    expect(d.map((x) => x.id)).toEqual(['desaccord']);
    expect(d[0]!.link?.to).toBe('/outils/accordeur');
  });
  it('tout juste : aucun diagnostic', () => {
    expect(diagnose(getChord('Em')!, [0, 1, 2, 3, 4, 5].map(ok), STANDARD.strings)).toEqual([]);
  });
  it('classement : la cause qui touche le plus de cordes passe devant', () => {
    const g = getChord('G')!; // 320003
    const d = diagnose(g, [
      { index: 0, result: 'manquante', cents: null, heardMidi: null },
      { index: 2, result: 'etouffee', cents: null, heardMidi: null },
      { index: 3, result: 'etouffee', cents: null, heardMidi: null },
      ok(1), ok(4), ok(5),
    ], STANDARD.strings);
    expect(d[0]).toMatchObject({ id: 'doigt-voisin', strings: [4] });
    expect(d.map((x) => x.id)).toContain('corde-ratee');
  });
});
