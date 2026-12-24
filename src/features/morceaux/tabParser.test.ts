import { describe, expect, it } from 'vitest';
import { changeKey, chordRatio, parseTab, revertedKeys, splitChordPro } from './tabParser';
import { rewriteChordLine } from './chordLine';
import { CHORDPRO_STYLE, TABS_AND_NOISE, UG_STYLE } from './fixtures/samples';
import type { SongSection } from '../../data/types';

function allText(sections: SongSection[]): string {
  return sections.flatMap((s) => [s.name, ...s.lines.map((l) => ('text' in l ? l.text : ''))]).join('\n');
}

/** Aucune perte silencieuse : chaque ligne non vide du texte brut se retrouve dans le résultat ou dans le journal. */
function expectNoSilentLoss(raw: string) {
  const r = parseTab(raw);
  const out = allText(r.sections);
  const logged = r.changes.map((c) => c.before).join('\n');
  const flatOut = out.replace(/\s+/g, ' ');
  for (const line of raw.split('\n')) {
    const t = line.trim();
    if (!t) continue;
    const words = t.replace(/[[\]:]/g, ' ').split(/\s+/).filter(Boolean);
    const inOutput = words.every((w) => flatOut.includes(w));
    expect(inOutput || logged.includes(t) || logged.includes(line.replace(/\s+$/, '')), `ligne perdue : « ${t} »`).toBe(true);
  }
}

describe('analyse de tablature', () => {
  it('reconnaît les accordages drop C, drop D et demi-ton', () => {
    expect(parseTab('Tuning: Drop C\n[Verse]\nC5 D5').meta.tuning).toBe('drop-c');
    expect(parseTab('Accordage : drop D\n[Verse]\nD5 A5').meta.tuning).toBe('drop-d');
    expect(parseTab('Tuning: Drop C#\n[Verse]\nC5 D5').meta.tuning).not.toBe('drop-c');
  });
  it('format type Ultimate Guitar : sections, accords, métadonnées, parasites', () => {
    const r = parseTab(UG_STYLE);
    expect(r.sections.map((s) => s.name)).toEqual(['', 'Intro', 'Verse 1', 'Chorus', 'Solo']);
    expect(r.chords).toEqual(['G', 'D', 'Em', 'C']);
    expect(r.meta).toEqual({ capo: 2, tuning: 'standard', key: 'G' });
    const verse = r.sections[2]!.lines;
    expect(verse.map((l) => l.kind)).toEqual(['chords', 'lyrics', 'chords', 'lyrics']);
    expect(r.sections[4]!.lines.every((l) => l.kind === 'tab')).toBe(true);
    const removed = r.changes.filter((c) => c.action === 'parasite-supprime').map((c) => c.before);
    expect(removed).toEqual(["Tabbed by: quelqu'un", 'Difficulty: novice', 'Last update: 2024', 'https://www.example.com/tab/123']);
    expect(r.changes.filter((c) => c.action === 'metadonnee')).toHaveLength(3);
    // Le titre n'est pas un parasite : il reste dans le texte.
    expect(r.sections[0]!.lines[0]).toEqual({ kind: 'lyrics', text: 'Mon Morceau Test Chords by Un Artiste' });
    expect(r.sections[3]!.lines[0]).toEqual({ kind: 'chords', text: 'C    G    D    Em  (x2)' });
  });

  it('chaque transformation est annulable', () => {
    const first = parseTab(UG_STYLE);
    const url = first.changes.find((c) => c.before.startsWith('https'))!;
    const again = parseTab(UG_STYLE, { reverted: new Set([changeKey(url)]) });
    expect(allText(again.sections)).toContain('https://www.example.com/tab/123');
    expect(again.changes.find((c) => c.before.startsWith('https'))!.reverted).toBe(true);
    expect(revertedKeys(again.changes)).toEqual(new Set([changeKey(url)]));
  });

  it('accords en ligne [A] placés au-dessus des paroles, alignés', () => {
    const { chords, lyrics } = splitChordPro('[A]Des paroles [Bm]inventées');
    expect(lyrics).toBe('Des paroles inventées');
    expect(chords).toBe('A           Bm');
    expect(chords.indexOf('Bm')).toBe(lyrics.indexOf('inventées'));
    const r = parseTab(CHORDPRO_STYLE);
    expect(r.chords).toEqual(['A', 'Bm', 'D']);
    expect(r.changes.some((c) => c.action === 'accords-en-ligne')).toBe(true);
  });

  it('tabulations, lignes ambiguës signalées et corrigeables', () => {
    const r = parseTab(TABS_AND_NOISE);
    expect(r.changes.find((c) => c.action === 'tabulations')).toBeDefined();
    expect(r.sections[0]!.name).toBe('Intro');
    expect(r.sections[0]!.lines[0]).toEqual({ kind: 'chords', text: '    A    Bm    D    A' });
    expect(chordRatio('Am I wrong').ratio).toBeLessThan(0.5);
    const amb = r.changes.find((c) => c.action === 'ambigu-paroles')!;
    expect(amb.before).toBe('D A D man');
    const fixed = parseTab(TABS_AND_NOISE, { reverted: new Set([changeKey(amb)]) });
    expect(fixed.sections[0]!.lines.find((l) => 'text' in l && l.text === 'D A D man')!.kind).toBe('chords');
  });

  it.each([['UG', UG_STYLE], ['ChordPro', CHORDPRO_STYLE], ['bruit', TABS_AND_NOISE]])('%s : aucune perte silencieuse', (_, raw) => {
    expectNoSilentLoss(raw);
  });
});

describe('ligne d’accords transposée ou simplifiée', () => {
  it('garde l’alignement des accords suivants', () => {
    const line = 'A          Bm         D          A';
    const { text } = rewriteChordLine(line, { transpose: 1, simplify: false });
    expect(text).toBe('Bb         Cm         Eb         Bb');
    for (const [a, b] of [['Bm', 'Cm'], ['D ', 'Eb']]) expect(text.indexOf(b!)).toBe(line.indexOf(a!));
  });
  it('signale chaque simplification par un astérisque', () => {
    const r = rewriteChordLine('A   Bm   D   A', { transpose: 0, simplify: true });
    expect(r.text).toBe('A   Bm7* D   A');
    expect(r.simplified).toEqual(['Bm7 ← Bm']);
  });
  it('laisse intacts les mots qui ne sont pas des accords', () => {
    expect(rewriteChordLine('| A | Bm | (x2)', { transpose: 2, simplify: false }).text).toBe('| B | C#m | (x2)');
  });
});
