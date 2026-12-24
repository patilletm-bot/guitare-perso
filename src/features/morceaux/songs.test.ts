import { afterEach, describe, expect, it } from 'vitest';
import { ROCK_PACK } from '../../content/rockPack';
import { ROCK_PACK_2 } from '../../content/rockPack2';
import { ROCK_PACK_3 } from '../../content/rockPack3';
const ALL_PACK = [...ROCK_PACK, ...ROCK_PACK_2, ...ROCK_PACK_3];
import { chordForSymbol } from '../../content/chords';
import { createDb, type GuitareDb } from '../../data/db';
import { WHATS_UP_ID, WHATS_UP_RAW } from '../../content/whatsUp';
import { parseTab, changeKey } from './tabParser';
import {
  addVersion, createPlaylist, createSongFromImport, deleteSong, ensureSeed, movePlaylistItem, setActiveVersion, songToText, toggleInPlaylist, updateVersion, versionSignals,
} from './songs';
import { filterSongs, EMPTY_FILTER, isPlayable, masteredSymbols } from './library';
import { UG_STYLE } from './fixtures/samples';

let dbs: GuitareDb[] = [];
let n = 0;
const fresh = () => { const db = createDb(`songs-${Date.now()}-${n++}`); dbs.push(db); return db; };
afterEach(async () => { for (const db of dbs) { db.close(); await db.delete(); } dbs = []; });
const draft = (raw: string, extra = {}) => ({ rawText: raw, reverted: new Set<string>(), title: 'Test', artist: 'Moi', source: 'site', label: 'v1', reliability: 3 as const, ...extra });

describe('« What’s Up » préchargé', () => {
  it('est conforme au cahier des charges', async () => {
    const db = fresh();
    await ensureSeed(db);
    const song = (await db.songs.get(WHATS_UP_ID))!;
    expect(song).toMatchObject({ title: "What's Up", artist: '4 Non Blondes', key: 'A', workTempo: 72, originalTempo: 134, chords: ['A', 'Bm', 'D'], origin: 'precharge' });
    expect(song.workTempo).toBeGreaterThanOrEqual(70);
    expect(song.workTempo).toBeLessThanOrEqual(80);
    expect(song.practice.simplify).toBe(true);
    expect(song.nextStep).toMatch(/80 BPM/);
    const parsed = parseTab(WHATS_UP_RAW);
    expect(parsed.chords).toEqual(['A', 'Bm', 'D']);
    expect(parsed.changes.filter((c) => c.action === 'ambigu-paroles')).toEqual([]);
    expect(WHATS_UP_RAW).toContain('↓         ↓    ↑         ↑    ↓    ↑');
    const v = (await db.songVersions.where('songId').equals(WHATS_UP_ID).first())!;
    expect(songToText(song, v, { transpose: 0, simplify: true })).toContain('Bm7*');
  });

  it('n’est préchargé qu’une fois : supprimé, il ne revient pas', async () => {
    const db = fresh();
    await ensureSeed(db);
    await ensureSeed(db);
    expect(await db.songs.count()).toBe(1 + ALL_PACK.length);
    await deleteSong(db, WHATS_UP_ID);
    await deleteSong(db, ROCK_PACK[0]!.song.id);
    await ensureSeed(db);
    expect(await db.songs.count()).toBe(ALL_PACK.length - 1);
    expect(await db.songs.get(WHATS_UP_ID)).toBeUndefined();
    expect(await db.songVersions.count()).toBe(ALL_PACK.length - 1);
  });
});

describe('pack de morceaux rock', () => {
  it('ajouté aussi dans une base existante qui avait déjà What’s Up', async () => {
    const db = fresh();
    await db.meta.put({ key: 'seed:whats-up', value: '2026-12-21T10:00:00.000Z' });
    await ensureSeed(db);
    expect(await db.songs.count()).toBe(ALL_PACK.length);
  });

  it('deuxième pack ajouté aux bases qui avaient déjà le premier', async () => {
    const db = fresh();
    await db.meta.bulkPut([
      { key: 'seed:whats-up', value: '2026-12-21T10:00:00.000Z' },
      { key: 'seed:rock-1', value: '2026-12-24T10:00:00.000Z' },
    ]);
    await ensureSeed(db);
    expect(await db.songs.count()).toBe(ROCK_PACK_2.length + ROCK_PACK_3.length);
    expect((await db.songs.get('precharge-toxicity'))!.tuning).toBe('drop-c');
  });

  it('identifiants uniques, titres uniques', () => {
    expect(new Set(ALL_PACK.map((p) => p.song.id)).size).toBe(ALL_PACK.length);
    expect(new Set(ALL_PACK.map((p) => p.versionId)).size).toBe(ALL_PACK.length);
  });

  it.each(ALL_PACK.map((p) => [p.song.title, p] as const))('%s : grille lisible et accords connus', (_t, p) => {
    const parsed = parseTab(p.raw);
    expect(parsed.changes.filter((c) => c.action === 'ambigu-paroles')).toEqual([]);
    expect(new Set(p.song.chords)).toEqual(new Set(parsed.chords));
    for (const c of p.song.chords) expect(chordForSymbol(c), c).toBeDefined();
    expect(p.song.workTempo!).toBeLessThan(p.song.originalTempo ?? 999);
  });
});

describe('bibliothèque', () => {
  it('import : fiche pré-remplie avec les informations détectées, texte brut conservé', async () => {
    const db = fresh();
    const id = await createSongFromImport(db, draft(UG_STYLE));
    const song = (await db.songs.get(id))!;
    expect(song).toMatchObject({ capo: 2, tuning: 'standard', key: 'G', chords: ['G', 'D', 'Em', 'C'], origin: 'importe' });
    const v = (await db.songVersions.where('songId').equals(id).first())!;
    expect(v.rawText).toBe(UG_STYLE);
    expect(v.reliability).toBe(3);
    expect(versionSignals(v)).toMatchObject({ corrections: 0, removed: 7 });
  });

  it('versions : ajout, correction annulable, version active', async () => {
    const db = fresh();
    const id = await createSongFromImport(db, draft(UG_STYLE));
    const v2 = await addVersion(db, id, draft('A  D  E\nparoles'));
    expect((await db.songs.get(id))!.chords).toEqual(['A', 'D', 'E']);
    const all = await db.songVersions.where('songId').equals(id).toArray();
    expect(all.filter((v) => v.active).map((v) => v.id)).toEqual([v2]);
    const first = all.find((v) => v.id !== v2)!;
    await setActiveVersion(db, id, first.id);
    expect((await db.songs.get(id))!.chords).toEqual(['G', 'D', 'Em', 'C']);
    const url = first.cleanupLog.find((c) => c.before.startsWith('https'))!;
    await updateVersion(db, first.id, { rawText: first.rawText, reverted: new Set([changeKey(url)]), label: 'v1', source: 'site', reliability: 4, personalCorrections: 'Lien gardé' });
    const fixed = (await db.songVersions.get(first.id))!;
    expect(fixed.cleanupLog.find((c) => c.before.startsWith('https'))!.reverted).toBe(true);
    expect(versionSignals(fixed).corrections).toBe(2);
  });

  it('playlists : ajout, ordre, nettoyage à la suppression du morceau', async () => {
    const db = fresh();
    const a = await createSongFromImport(db, draft('A D', { title: 'A' }));
    const b = await createSongFromImport(db, draft('E A', { title: 'B' }));
    const pl = await createPlaylist(db, 'Soirée', 'setlist');
    await toggleInPlaylist(db, pl, a);
    await toggleInPlaylist(db, pl, b);
    await movePlaylistItem(db, pl, 1, -1);
    expect((await db.playlists.get(pl))!.songIds).toEqual([b, a]);
    await deleteSong(db, b);
    expect((await db.playlists.get(pl))!.songIds).toEqual([a]);
  });

  it('filtres : recherche sans accents, statut, accords maîtrisés (simplifications comprises)', async () => {
    const db = fresh();
    await ensureSeed(db);
    const songs = (await db.songs.toArray()).filter((x) => x.id === WHATS_UP_ID);
    const mastered = masteredSymbols([
      { chordId: 'A', favorite: false, mastered: true, lastCheckedAt: null },
      { chordId: 'D', favorite: false, mastered: true, lastCheckedAt: null },
    ]);
    expect(isPlayable(songs[0]!, mastered)).toBe(false);
    mastered.add('Bm7');
    expect(isPlayable(songs[0]!, mastered)).toBe(true);
    expect(filterSongs(songs, { ...EMPTY_FILTER, query: 'whats' }, mastered)).toHaveLength(1);
    expect(filterSongs(songs, { ...EMPTY_FILTER, query: 'non blondes' }, mastered)).toHaveLength(1);
    expect(filterSongs(songs, { ...EMPTY_FILTER, status: 'maitrise' }, mastered)).toHaveLength(0);
    expect(filterSongs(songs, { ...EMPTY_FILTER, maxTempo: 60 }, mastered)).toHaveLength(0);
    expect(filterSongs(songs, { ...EMPTY_FILTER, playableOnly: true, key: 'A' }, mastered)).toHaveLength(1);
  });
});
