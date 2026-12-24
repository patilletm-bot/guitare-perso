import 'fake-indexeddb/auto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { createDb, type GuitareDb } from '../../data/db';
import { migrateExport } from '../../data/exportImport';
import { deleteSong } from '../morceaux/songs';
import { MAX_SCORE_BYTES, ScoreFileError, addScoreFile, checkScoreFile, deleteScoreFile, detectFormat, fromBase64, toBase64 } from './scores';

const enc = (s: string) => new TextEncoder().encode(s);
const dbs: GuitareDb[] = [];
afterEach(async () => { for (const d of dbs.splice(0)) { d.close(); await d.delete(); } });

describe('fichiers de partition', () => {
  it('reconnaît les formats Guitar Pro et MusicXML d’après le contenu', () => {
    expect(detectFormat('a.gp5', enc('\u0018FICHIER GUITAR PRO v5.00'))).toBe('gp5');
    expect(detectFormat('a.gp3', enc('\u0018FICHIER GUITAR PRO v3.00'))).toBe('gp3');
    expect(detectFormat('a.gpx', enc('BCFZ....'))).toBe('gpx');
    expect(detectFormat('a.gp', enc('PK\u0003\u0004....'))).toBe('gp');
    expect(detectFormat('a.mxl', enc('PK\u0003\u0004....'))).toBe('musicxml');
    expect(detectFormat('a.xml', enc('<?xml version="1.0"?><score-partwise>'))).toBe('musicxml');
    expect(detectFormat('a.gp5', enc('pas une partition'))).toBeNull();
    expect(detectFormat('a.zip', enc('PK\u0003\u0004....'))).toBeNull();
  });
  it('le vrai fichier .gp de test est reconnu', () => {
    const bytes = new Uint8Array(readFileSync(join(process.cwd(), 'e2e/fixtures/exercice-original.gp')));
    expect(checkScoreFile('exercice-original.gp', bytes)).toBe('gp');
  });
  it('refuse un fichier vide, trop gros ou inconnu', () => {
    expect(() => checkScoreFile('a.gp', new Uint8Array())).toThrow(ScoreFileError);
    expect(() => checkScoreFile('a.gp5', new Uint8Array(MAX_SCORE_BYTES + 1))).toThrow(/trop gros/);
    expect(() => checkScoreFile('a.gp5', enc('texte'))).toThrow(/Format non reconnu/);
  });
  it('base64 aller-retour, y compris pour un gros fichier', () => {
    const bytes = new Uint8Array(200_000).map((_, i) => (i * 37) % 256);
    expect(fromBase64(toBase64(bytes))).toEqual(bytes);
  });
  it('enregistre, supprime, et part avec son morceau', async () => {
    const db = createDb(`scores-${Math.random()}`);
    dbs.push(db);
    await db.songs.add({ id: 's', title: 'T', artist: '', key: null, capo: 0, tuning: 'standard', originalTempo: null, workTempo: null, difficulty: 1, status: 'a-apprendre', progress: 0, notes: '', nextStep: '', favorite: false, tags: [], chords: [], origin: 'importe', practice: { transpose: 0, simplify: false, scrollSpeed: 20 }, lastPracticedAt: null, createdAt: '2026-12-24T10:00:00.000Z', updatedAt: '2026-12-24T10:00:00.000Z' });
    const a = await addScoreFile(db, 's', 'a.gp5', enc('\u0018FICHIER GUITAR PRO v5.00 xxx'));
    await addScoreFile(db, 's', 'b.gpx', enc('BCFZ xxx'));
    expect((await db.scoreFiles.get(a))!.format).toBe('gp5');
    await deleteScoreFile(db, a);
    expect(await db.scoreFiles.count()).toBe(1);
    await deleteSong(db, 's');
    expect(await db.scoreFiles.count()).toBe(0);
  });
  it('export en version 3 : la table des partitions est ajoutée, vide', () => {
    const out = migrateExport({ format: 'guitare-perso', schemaVersion: 3, tables: { songs: [] } }) as { schemaVersion: number; tables: { scoreFiles: unknown[] } };
    expect(out.schemaVersion).toBe(5);
    expect(out.tables.scoreFiles).toEqual([]);
  });
});
