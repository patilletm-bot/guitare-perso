import { describe, expect, it } from 'vitest';
import { createDb } from '../../data/db';
import { buildExport, restoreExport } from '../../data/exportImport';
import { sampleTables } from '../../data/fixtures';
import { deleteSong } from '../morceaux/songs';
import { AudioFileError, MAX_AUDIO_BYTES, addAudioTrack, checkAudioFile, deleteAudioTrack, formatTime, loopJump, stepSpeed, withLoopEnd, withLoopStart } from './tracks';

const none = { loopStart: null, loopEnd: null };

describe('boucle', () => {
  it('se pose avec un début puis une fin', () => {
    const a = withLoopStart(none, 12.345, 200);
    expect(a).toEqual({ loopStart: 12.35, loopEnd: null });
    expect(withLoopEnd(a, 20, 200)).toEqual({ loopStart: 12.35, loopEnd: 20 });
  });
  it('sans début choisi, part du début du morceau', () => expect(withLoopEnd(none, 8, 200)).toEqual({ loopStart: 0, loopEnd: 8 }));
  it('reste dans le morceau et garde une durée minimale', () => {
    expect(withLoopEnd({ loopStart: 10, loopEnd: null }, 5, 200).loopEnd).toBe(10.5);
    expect(withLoopStart(none, 500, 200).loopStart).toBe(199.5);
    expect(withLoopEnd({ loopStart: 10, loopEnd: null }, 999, 200).loopEnd).toBe(200);
  });
  it('un début après la fin efface la fin', () => expect(withLoopStart({ loopStart: 1, loopEnd: 5 }, 6, 200)).toEqual({ loopStart: 6, loopEnd: null }));
  it('revient au début seulement une fois la fin atteinte', () => {
    expect(loopJump({ loopStart: 2, loopEnd: 4 }, 3.9)).toBeNull();
    expect(loopJump({ loopStart: 2, loopEnd: 4 }, 4)).toBe(2);
    expect(loopJump({ loopStart: 2, loopEnd: null }, 50)).toBeNull();
  });
});

it('vitesse par pas de 5 %, entre 40 et 120 %', () => {
  expect(stepSpeed(1, -1)).toBe(0.95);
  expect(stepSpeed(0.4, -1)).toBe(0.4);
  expect(stepSpeed(1.2, 1)).toBe(1.2);
});

it('affiche les durées', () => {
  expect(formatTime(75.4)).toBe('1:15');
  expect(formatTime(75.4, true)).toBe('1:15,4');
  expect(formatTime(59.97, true)).toBe('1:00,0');
});

it('refuse un fichier vide ou énorme', () => {
  expect(() => checkAudioFile(0)).toThrow(AudioFileError);
  expect(() => checkAudioFile(MAX_AUDIO_BYTES + 1)).toThrow(AudioFileError);
});

describe('stockage', () => {
  it('suit le morceau : absent de l’export, gardé à la restauration, effacé avec le morceau', async () => {
    const db = createDb(`test-audio-${Date.now()}`);
    const song = sampleTables().songs[0]!;
    await db.songs.bulkAdd([song, { ...song, id: 'autre' }]);
    const blob = new Blob(['abc']);
    const kept = await addAudioTrack(db, 'song-1', 'a.mp3', blob, 10);
    const lost = await addAudioTrack(db, 'autre', 'b.mp3', blob, 10);
    const other = await addAudioTrack(db, 'song-1', 'c.mp3', blob, 10);
    await deleteAudioTrack(db, other);
    const file = await buildExport(db);
    expect(Object.keys(file.tables)).not.toContain('audioTracks');
    file.tables.songs = file.tables.songs.filter((s) => s.id === 'song-1');
    await restoreExport(db, file);
    expect(await db.audioTracks.toCollection().primaryKeys()).toEqual([kept]);
    expect(await db.audioData.get(lost)).toBeUndefined();
    await deleteSong(db, 'song-1');
    expect(await db.audioTracks.count() + await db.audioData.count()).toBe(0);
    await db.delete();
  });
});
