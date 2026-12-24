import { describe, expect, it } from 'vitest';
import type { Song } from '../../data/types';
import { libraryChords, missingChords, readiness } from './ready';
import { ROCK_PACK } from '../../content/rockPack';
import { ROCK_PACK_2 } from '../../content/rockPack2';
import { ROCK_PACK_3 } from '../../content/rockPack3';
import { packSongToSong } from '../../content/rockPack';

const s = (id: string, chords: string[], extra: Partial<Song> = {}): Song => ({
  id, title: id, artist: '', key: null, capo: 0, tuning: 'standard', originalTempo: null, workTempo: null, difficulty: 2,
  status: 'a-apprendre', progress: 0, notes: '', nextStep: '', favorite: false, tags: [], chords, origin: 'saisi',
  practice: { transpose: 0, simplify: false, scrollSpeed: 20 }, lastPracticedAt: null, createdAt: '', updatedAt: '', ...extra,
});

describe('prêt à jouer', () => {
  it('liste les accords qui manquent, sans doublon', () => {
    expect(missingChords(s('a', ['G', 'C', 'D', 'G']), new Set(['G', 'D']))).toEqual(['C']);
  });
  it('une version simplifiée maîtrisée suffit', () => {
    expect(missingChords(s('a', ['F', 'Cadd9']), new Set(['Fmaj7', 'C']))).toEqual([]);
  });
  it('en drop C, un power chord connu suffit pour tous les power chords', () => {
    const song = s('a', ['C5', 'G#5', 'D#5'], { tuning: 'drop-c' });
    expect(missingChords(song, new Set(['E5']))).toEqual([]);
    expect(missingChords({ ...song, tuning: 'standard' }, new Set(['E5']))).toEqual(['C5', 'G#5', 'D#5']);
  });
  it('trie prêts et presque prêts, et regroupe ce qu’un accord débloque', () => {
    const songs = [
      s('dur', ['G', 'D'], { difficulty: 3 }), s('facile', ['G', 'D'], { difficulty: 1 }),
      s('c1', ['G', 'C']), s('c2', ['D', 'C']), s('f', ['G', 'F']), s('loin', ['A', 'B', 'C']),
      s('fini', ['G'], { status: 'maitrise' }), s('vide', []),
    ];
    const r = readiness(songs, new Set(['G', 'D']));
    expect(r.ready.map((x) => x.id)).toEqual(['facile', 'dur']);
    expect(r.oneAway.map((x) => x.song.id).sort()).toEqual(['c1', 'c2', 'f']);
    expect(r.unlocks.map((u) => [u.symbol, u.songs.length, u.chordId])).toEqual([['C', 2, 'C'], ['F', 1, expect.any(String)]]);
  });
  it('rien n’est proposé tant qu’aucun accord n’est maîtrisé', () => {
    expect(readiness([s('a', ['G'])], new Set())).toEqual({ ready: [], oneAway: [], unlocks: [] });
  });
  it('avec quelques accords ouverts, la bibliothèque préchargée propose des morceaux', () => {
    const songs = [...ROCK_PACK, ...ROCK_PACK_2, ...ROCK_PACK_3].map((p) => packSongToSong(p, '2026-12-24T10:00:00.000Z'));
    const r = readiness(songs, new Set(['E5', 'A5', 'D5', 'G5', 'C5', 'B5', 'F#5']));
    expect(r.ready.length).toBeGreaterThan(5);
    const chords = libraryChords(songs);
    expect(chords[0]!.count).toBeGreaterThanOrEqual(chords.at(-1)!.count);
    expect(chords.every((c) => c.chordId)).toBe(true);
  });
});
