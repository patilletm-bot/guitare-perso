import { describe, expect, it } from 'vitest';
import { chordForSymbol } from '../../content/chords';
import { createDb } from '../../data/db';
import { buildExport, parseExport } from '../../data/exportImport';
import { readFileAsText } from '../../platform/files';
import { setSymbolMastered, toggleChordFlag } from '../accords/chordProgress';
import { buildGrid } from '../groupe/grid';
import { rewriteChordLine } from './chordLine';
import { masteredSymbols } from './library';
import { createSongFromImport, ensureSeed } from './songs';
import { parseTab } from './tabParser';

describe('import : cas réels', () => {
  it.each(['C|--5-5-7---', 'F|---0--0---', 'Eb|--3--3---', 'D#|--3--3---', 'A|--5t8--<12>--|'])('« %s » est une ligne de tablature', (line) => {
    expect(parseTab(line).sections[0]!.lines[0]!.kind).toBe('tab');
  });

  it('barres collées aux accords : reconnues, transposées, en grille ; % rejoue la mesure', () => {
    const r = parseTab('|Am |F |% |G |');
    expect(r.chords).toEqual(['Am', 'F', 'G']);
    expect(buildGrid(r.sections)[0]!.bars.map((b) => b.chords[0])).toEqual(['Am', 'F', 'F', 'G']);
    expect(rewriteChordLine('|Am |F |', { transpose: 2, simplify: false }).text).toBe('|Bm |G |');
  });

  it('capodastre impossible ignoré : la sauvegarde reste restaurable', async () => {
    const db = createDb(`capo-${Math.random()}`);
    const id = await createSongFromImport(db, { rawText: 'Capo 15\nAm F', reverted: new Set(), title: 'x', artist: '', source: '', label: '', reliability: null });
    expect((await db.songs.get(id))!.capo).toBe(0);
    const exported = JSON.stringify(await buildExport(db));
    expect(() => parseExport(exported)).not.toThrow();
  });

  it('fichier texte ancien (Windows-1252) : accents lisibles', async () => {
    const file = { arrayBuffer: async () => new Uint8Array([0xe9, 0x74, 0xe9]).buffer } as File;
    expect(await readFileAsText(file)).toBe('été');
  });

  it('bibliothèque préchargée : chaque accord simplifié a son schéma', async () => {
    const db = createDb(`simple-${Math.random()}`);
    await ensureSeed(db);
    for (const s of await db.songs.toArray()) for (const c of s.chords) {
      for (const x of rewriteChordLine(c, { transpose: 0, simplify: true }).simplified) expect(chordForSymbol(x.split(' ')[0]!), `${s.title} : ${x}`).toBeDefined();
    }
  });

  it('décocher un accord retire toutes ses formes', async () => {
    const db = createDb(`formes-${Math.random()}`);
    await toggleChordFlag(db, 'F', 'mastered');
    expect(masteredSymbols(await db.chordProgress.toArray()).has('F')).toBe(true);
    await setSymbolMastered(db, 'F', 'F-petit', false);
    expect(masteredSymbols(await db.chordProgress.toArray()).has('F')).toBe(false);
  });
});
