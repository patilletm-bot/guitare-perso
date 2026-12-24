import type { GuitareDb } from '../../data/db';
import { newId } from '../../data/ids';
import type { ScoreFile } from '../../data/types';

/** Taille maximale d'un fichier de partition : une partition Guitar Pro fait rarement plus de 1 Mo. */
export const MAX_SCORE_BYTES = 10 * 1024 * 1024;

export const SCORE_ACCEPT = '.gp,.gp3,.gp4,.gp5,.gpx,.xml,.musicxml,.mxl';

export const FORMAT_LABELS: Record<ScoreFile['format'], string> = {
  gp3: 'Guitar Pro 3',
  gp4: 'Guitar Pro 4',
  gp5: 'Guitar Pro 5',
  gpx: 'Guitar Pro 6',
  gp: 'Guitar Pro 7 ou 8',
  musicxml: 'MusicXML',
};

/** Reconnaît le format d'après le contenu (et l'extension pour les archives zip). */
export function detectFormat(name: string, bytes: Uint8Array): ScoreFile['format'] | null {
  const head = new TextDecoder('latin1').decode(bytes.slice(0, 64));
  const m = /FICHIER GUITAR PRO v([345])/.exec(head);
  if (m) return `gp${m[1]}` as ScoreFile['format'];
  if (head.startsWith('BCFZ') || head.startsWith('BCFS')) return 'gpx';
  const ext = name.toLowerCase().split('.').pop() ?? '';
  if (head.startsWith('PK\u0003\u0004')) return ext === 'mxl' ? 'musicxml' : ext === 'gp' ? 'gp' : null;
  if (/^\s*(\ufeff)?<\?xml|^\s*<score-(partwise|timewise)/.test(head) || ['xml', 'musicxml'].includes(ext)) {
    return /<\?xml|<score-|<!DOCTYPE/.test(head) ? 'musicxml' : null;
  }
  return null;
}

export function toBase64(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

export function fromBase64(b64: string): Uint8Array {
  const s = atob(b64);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

export class ScoreFileError extends Error {}

/** Vérifie le fichier avant tout enregistrement. */
export function checkScoreFile(name: string, bytes: Uint8Array): ScoreFile['format'] {
  if (bytes.length === 0) throw new ScoreFileError('Le fichier est vide.');
  if (bytes.length > MAX_SCORE_BYTES) throw new ScoreFileError('Fichier trop gros (plus de 10 Mo) pour une partition.');
  const format = detectFormat(name, bytes);
  if (!format) throw new ScoreFileError('Format non reconnu. Formats lus : Guitar Pro 3 à 8 (.gp3, .gp4, .gp5, .gpx, .gp) et MusicXML.');
  return format;
}

export async function addScoreFile(db: GuitareDb, songId: string, name: string, bytes: Uint8Array, now = new Date()): Promise<string> {
  const format = checkScoreFile(name, bytes);
  const id = newId();
  await db.scoreFiles.add({ id, songId, name, format, sizeBytes: bytes.length, dataBase64: toBase64(bytes), importedAt: now.toISOString(), trackIndex: 0 });
  return id;
}

export async function deleteScoreFile(db: GuitareDb, id: string): Promise<void> {
  await db.scoreFiles.delete(id);
}
