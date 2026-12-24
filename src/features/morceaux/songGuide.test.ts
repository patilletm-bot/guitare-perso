import { describe, expect, it } from 'vitest';
import { ROCK_PACK } from '../../content/rockPack';
import { ROCK_PACK_2 } from '../../content/rockPack2';
import { ROCK_PACK_3 } from '../../content/rockPack3';
import { packSongToSong } from '../../content/rockPack';
import { parseTab } from './tabParser';
import { hardestChanges, learningGuide, songChord, tempoLadder } from './songGuide';

const NOW = '2026-12-24T10:00:00.000Z';
const ALL = [...ROCK_PACK, ...ROCK_PACK_2, ...ROCK_PACK_3];

describe('accords adaptés à l’accordage du morceau', () => {
  it('drop C : power chords à un doigt, case = note au-dessus de Do', () => {
    expect(songChord('C5', 'drop-c').shape!.frets).toEqual([0, 0, 0, -1, -1, -1]);
    expect(songChord('D5', 'drop-c').shape!.frets).toEqual([2, 2, 2, -1, -1, -1]);
    expect(songChord('Ab5', 'drop-c').shape!.frets).toEqual([8, 8, 8, -1, -1, -1]);
    expect(songChord('G5', 'drop-c').shape!.barre).toEqual({ fret: 7, fromString: 0, toString: 2 });
  });
  it('drop D : D5 à vide, E5 case 2', () => {
    expect(songChord('D5', 'drop-d').shape!.frets).toEqual([0, 0, 0, -1, -1, -1]);
    expect(songChord('E5', 'drop-d').shape!.frets).toEqual([2, 2, 2, -1, -1, -1]);
  });
  it('accordage standard : forme de la bibliothèque, avec la variante simplifiée des barrés', () => {
    const bm = songChord('Bm', 'standard');
    expect(bm.fromLibrary).toBe(true);
    expect(bm.simpler!.symbol).toBe('Bm7');
    expect(songChord('C5', 'standard').shape!.frets).toEqual([-1, 3, 5, 5, -1, -1]);
  });
  it('drop : avertit quand une forme standard utilise la 6e corde', () => {
    expect(songChord('G', 'drop-d').note).toMatch(/6e corde/);
    expect(songChord('D', 'drop-d').note).toBeUndefined();
  });
});

describe('guide d’apprentissage', () => {
  it('paliers de tempo jusqu’au tempo original', () => {
    expect(tempoLadder(80, 112)).toEqual([80, 88, 96, 104, 112]);
    expect(tempoLadder(70, 76)).toEqual([70, 76]);
    expect(tempoLadder(70, null)).toEqual([70]);
    expect(tempoLadder(null, 100)).toEqual([]);
  });

  it('repère les changements difficiles de Creep (G ↔ B, B ↔ C…)', () => {
    const p = ROCK_PACK_2.find((x) => x.song.title === 'Creep')!;
    const changes = hardestChanges(p.song, parseTab(p.raw).sections);
    expect(changes.length).toBeGreaterThan(0);
    expect(changes.every((c) => c.a !== c.b)).toBe(true);
    expect(changes.some((c) => [c.a, c.b].includes('B'))).toBe(true);
  });

  it('signale les accords déjà maîtrisés', () => {
    const p = ROCK_PACK_2.find((x) => x.song.title === 'Zombie')!;
    const song = packSongToSong(p, NOW);
    const all = learningGuide(song, parseTab(p.raw).sections, new Set(['Em', 'C', 'G', 'D']));
    expect(all.find((s) => s.title === 'Apprendre les accords')!.lines[0]).toMatch(/déjà les 4 accords/);
  });

  it.each(ALL.map((p) => [p.song.title, p] as const))('%s : guide complet, chaque accord a un schéma', (_t, p) => {
    const song = packSongToSong(p, NOW);
    const sections = parseTab(p.raw).sections;
    for (const c of song.chords) expect(songChord(c, song.tuning).shape, c).toBeDefined();
    const titles = learningGuide(song, sections, new Set()).map((s) => s.title);
    expect(titles).toEqual(expect.arrayContaining(['Préparer la guitare', 'Apprendre les accords', 'Poser le rythme', 'Apprendre partie par partie', 'Monter le tempo']));
  });
});
