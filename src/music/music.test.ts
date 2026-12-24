import { describe, expect, it } from 'vitest';
import { frequencyToMidi, midiToFrequency, noteName, parseNote } from './notes';
import { chordTones, isChord, parseChord, simplifyChord, suggestCapo, transposeChord } from './chords';
import { getScaleType, scaleOnFretboard, scalePitchClasses } from './scales';
import { STANDARD, TUNINGS } from './tunings';
import { shapePitchClasses } from './shapes';

describe('notes', () => {
  it('lit les notes avec dièses et bémols', () => {
    expect(parseNote('A')).toBe(9);
    expect(parseNote('C#')).toBe(1);
    expect(parseNote('Db')).toBe(1);
    expect(parseNote('B♭')).toBe(10);
    expect(parseNote('Cb')).toBe(11);
    expect(parseNote('H')).toBeNull();
  });
  it('convertit fréquences et notes MIDI', () => {
    expect(midiToFrequency(69)).toBe(440);
    expect(midiToFrequency(40)).toBeCloseTo(82.41, 2);
    expect(frequencyToMidi(445)).toEqual({ midi: 69, cents: expect.closeTo(19.56, 1) });
  });
  it('les accordages ont les bonnes cordes', () => {
    expect(STANDARD.strings.map((m) => noteName(m % 12))).toEqual(['E', 'A', 'D', 'G', 'B', 'E']);
    expect(TUNINGS.find((t) => t.id === 'drop-d')!.strings[0]).toBe(38);
    // Drop C : tout un ton plus bas que le drop D (Do Sol Do Fa La Ré).
    expect(TUNINGS.find((t) => t.id === 'drop-c')!.strings.map((m, i) => TUNINGS[1]!.strings[i]! - m)).toEqual([2, 2, 2, 2, 2, 2]);
    expect(TUNINGS.find((t) => t.id === 'demi-ton-bas')!.strings.map((m, i) => STANDARD.strings[i]! - m)).toEqual([1, 1, 1, 1, 1, 1]);
  });
});

describe('accords', () => {
  it('reconnaît les noms d’accords usuels', () => {
    for (const c of ['A', 'Bm', 'Bm7', 'F#m', 'Cmaj7', 'Dsus4', 'E5', 'D/F#', 'Bbm7', 'Cadd9', 'G7', 'Am', 'Bdim']) expect(isChord(c), c).toBe(true);
    for (const c of ['Hello', 'The', 'x2', 'Am(', 'I']) expect(isChord(c), c).toBe(false);
  });
  it('donne les notes d’un accord', () => {
    expect(chordTones(parseChord('Bm')!)).toEqual([11, 2, 6]);
    expect(chordTones(parseChord('D/F#')!)).toEqual([2, 6, 9]);
  });
  it('transpose avec une orthographe cohérente', () => {
    expect(['A', 'Bm', 'D', 'A'].map((c) => transposeChord(c, 2))).toEqual(['B', 'C#m', 'E', 'B']);
    expect(['A', 'Bm', 'D'].map((c) => transposeChord(c, 1))).toEqual(['Bb', 'Cm', 'Eb']);
    expect(transposeChord('D/F#', -2)).toBe('C/E');
    expect(transposeChord('Bm7', 12)).toBe('Bm7');
    expect(transposeChord('pas un accord', 3)).toBe('pas un accord');
  });
  it('simplifie Bm en Bm7, F en Fmaj7, et ne touche pas aux accords déjà faciles', () => {
    expect(simplifyChord('Bm')).toMatchObject({ from: 'Bm', to: 'Bm7' });
    expect(simplifyChord('F')).toMatchObject({ to: 'Fmaj7' });
    expect(simplifyChord('B')).toMatchObject({ to: 'B7' });
    expect(simplifyChord('D/F#')).toMatchObject({ to: 'D' });
    expect(simplifyChord('Am')).toBeNull();
    expect(simplifyChord('A')).toBeNull();
  });
  it('suggère un capodastre qui ramène à des formes ouvertes', () => {
    // B, C#m, E, B : capo 2 → formes A, Bm, D, A (Bm reste un barré) ; capo 4 → G, Am, C, G : tout ouvert.
    const best = suggestCapo(['B', 'C#m', 'E', 'B'])[0]!;
    expect(best).toMatchObject({ capo: 4, openCount: 3 });
    expect(best.shapes).toEqual(['G', 'Am', 'C']);
  });
});

describe('gammes', () => {
  it('pentatonique mineure de La : A C D E G', () => {
    expect(scalePitchClasses(9, getScaleType('penta-mineure')).map((pc) => noteName(pc))).toEqual(['A', 'C', 'D', 'E', 'G']);
  });
  it('place les notes sur le manche, fondamentales marquées', () => {
    const notes = scaleOnFretboard(9, getScaleType('penta-mineure'), STANDARD.strings, 12);
    const box1 = notes.filter((n) => n.fret >= 5 && n.fret <= 8);
    expect(box1).toHaveLength(12);
    expect(box1.filter((n) => n.isRoot).map((n) => [n.string, n.fret])).toEqual([[0, 5], [2, 7], [5, 5]]);
  });
  it('forme d’accord → notes', () => {
    expect(shapePitchClasses([-1, 0, 2, 2, 2, 0], STANDARD.strings).sort()).toEqual([1, 4, 9]);
  });
});
