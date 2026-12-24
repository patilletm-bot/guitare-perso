import type { GuitareDb } from '../../data/db';
import { newId } from '../../data/ids';
import type { AudioTrack } from '../../data/types';

/** Un morceau en MP3 fait 3 à 15 Mo ; au-delà de 100 Mo, ce n'est sans doute pas un morceau. */
export const MAX_AUDIO_BYTES = 100 * 1024 * 1024;
export const AUDIO_ACCEPT = 'audio/*,.mp3,.m4a,.aac,.ogg,.opus,.wav,.flac';

export const MIN_SPEED = 0.4;
export const MAX_SPEED = 1.2;
export const SPEED_STEP = 0.05;
/** Durée minimale d'une boucle, en secondes. */
export const MIN_LOOP = 0.5;

export class AudioFileError extends Error {}

export function checkAudioFile(sizeBytes: number): void {
  if (sizeBytes === 0) throw new AudioFileError('Le fichier est vide.');
  if (sizeBytes > MAX_AUDIO_BYTES) throw new AudioFileError('Fichier trop gros (plus de 100 Mo) pour un morceau.');
}

/** Durée du fichier d'après le navigateur. Échoue si le téléphone ne sait pas le lire. */
export function readDuration(blob: Blob): Promise<number> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const el = new Audio();
    const finish = (duration: number | null) => {
      el.onloadedmetadata = el.onerror = null;
      el.removeAttribute('src');
      URL.revokeObjectURL(url);
      if (duration !== null && Number.isFinite(duration) && duration > 0) resolve(duration);
      else reject(new AudioFileError('Ton téléphone ne sait pas lire ce fichier. Essaie en MP3, M4A, OGG ou WAV.'));
    };
    el.preload = 'metadata';
    el.onloadedmetadata = () => finish(el.duration);
    el.onerror = () => finish(null);
    el.src = url;
  });
}

export async function addAudioTrack(db: GuitareDb, songId: string, name: string, blob: Blob, durationSec: number, now = new Date()): Promise<string> {
  const id = newId();
  await db.transaction('rw', db.audioTracks, db.audioData, async () => {
    await db.audioTracks.add({ id, songId, name, sizeBytes: blob.size, durationSec, importedAt: now.toISOString(), speed: 1, loopStart: null, loopEnd: null });
    await db.audioData.add({ id, blob });
  });
  return id;
}

export async function deleteAudioTrack(db: GuitareDb, id: string): Promise<void> {
  await db.transaction('rw', db.audioTracks, db.audioData, async () => {
    await db.audioTracks.delete(id);
    await db.audioData.delete(id);
  });
}

export type Loop = Pick<AudioTrack, 'loopStart' | 'loopEnd'>;

const round = (t: number) => Math.round(t * 100) / 100;

/** Pose le début de boucle. Une fin devenue incohérente est effacée. */
export function withLoopStart(loop: Loop, at: number, duration: number): Loop {
  const loopStart = round(Math.max(0, Math.min(duration - MIN_LOOP, at)));
  return { loopStart, loopEnd: loop.loopEnd !== null && loop.loopEnd - loopStart >= MIN_LOOP ? loop.loopEnd : null };
}

/** Pose la fin de boucle ; sans début choisi, la boucle part du début du morceau. */
export function withLoopEnd(loop: Loop, at: number, duration: number): Loop {
  const loopStart = loop.loopStart ?? 0;
  return { loopStart, loopEnd: round(Math.max(loopStart + MIN_LOOP, Math.min(duration, at))) };
}

/** Position où reprendre si la lecture a atteint la fin de la boucle, sinon null. */
export function loopJump(loop: Loop, time: number): number | null {
  return loop.loopStart !== null && loop.loopEnd !== null && time >= loop.loopEnd ? loop.loopStart : null;
}

export function stepSpeed(speed: number, delta: -1 | 1): number {
  return Math.round(Math.max(MIN_SPEED, Math.min(MAX_SPEED, speed + delta * SPEED_STEP)) * 100) / 100;
}

/** 75.4 → « 1:15 », avec dixièmes en option pour régler une boucle. */
export function formatTime(sec: number, tenths = false): string {
  const total = tenths ? Math.round(sec * 10) / 10 : Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total - m * 60;
  return `${m}:${tenths ? s.toFixed(1).padStart(4, '0').replace('.', ',') : String(s).padStart(2, '0')}`;
}
