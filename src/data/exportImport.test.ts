import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createDb, SCHEMA_VERSION, type GuitareDb } from './db';
import { buildExport, exportFileName, ImportError, importFromText, parseExport, restoreExport, serializeExport } from './exportImport';
import { sampleTables } from './fixtures';
import { TABLE_NAMES } from './types';

let counter = 0;
let dbs: GuitareDb[] = [];

function freshDb(): GuitareDb {
  const db = createDb(`test-${Date.now()}-${counter++}`);
  dbs.push(db);
  return db;
}

async function fill(db: GuitareDb) {
  const data = sampleTables();
  await db.transaction('rw', TABLE_NAMES.map((n) => db.table(n)), async () => {
    for (const name of TABLE_NAMES) {
      await db.table(name).clear();
      await db.table(name).bulkAdd(data[name]);
    }
  });
}

beforeEach(() => { dbs = []; });
afterEach(async () => {
  for (const db of dbs) { db.close(); await db.delete(); }
});

describe('export JSON', () => {
  it('contient toutes les tables, le format et la version du schéma', async () => {
    const db = freshDb();
    await fill(db);
    const file = await buildExport(db, new Date('2026-12-21T10:00:00Z'));
    expect(file.format).toBe('guitare-perso');
    expect(file.schemaVersion).toBe(SCHEMA_VERSION);
    expect(file.exportedAt).toBe('2026-12-21T10:00:00.000Z');
    expect(Object.keys(file.tables).sort()).toEqual([...TABLE_NAMES].sort());
    for (const name of TABLE_NAMES) expect(file.tables[name]).toHaveLength(1);
  });

  it('nomme le fichier avec la date du jour', () => {
    expect(exportFileName(new Date(2026, 0, 5))).toBe('guitare-perso-2026-01-05.json');
  });
});

describe('aller-retour export puis import sur base vide', () => {
  it('restaure toutes les tables strictement à l’identique', async () => {
    const source = freshDb();
    await fill(source);
    const text = serializeExport(await buildExport(source));

    const target = freshDb();
    await target.open();
    await importFromText(target, text);

    for (const name of TABLE_NAMES) {
      const a = await source.table(name).toArray();
      const b = await target.table(name).toArray();
      expect(b, name).toEqual(a);
    }
    // Un second export de la base restaurée donne le même contenu.
    const again = await buildExport(target, new Date(0));
    const first = await buildExport(source, new Date(0));
    expect(serializeExport(again)).toBe(serializeExport(first));
  });

  it('remplace les données existantes au lieu de les fusionner', async () => {
    const source = freshDb();
    await fill(source);
    const text = serializeExport(await buildExport(source));
    const target = freshDb();
    await target.songs.add({ ...sampleTables().songs[0]!, id: 'autre', title: 'À effacer' });
    await importFromText(target, text);
    expect((await target.songs.toArray()).map((s) => s.id)).toEqual(['song-1']);
  });
});

describe('import refusé sans rien modifier', () => {
  async function expectUntouched(text: string, message: RegExp) {
    const db = freshDb();
    await fill(db);
    const before = serializeExport(await buildExport(db, new Date(0)));
    await expect(importFromText(db, text)).rejects.toThrow(message);
    expect(serializeExport(await buildExport(db, new Date(0)))).toBe(before);
  }

  it('JSON invalide', () => expectUntouched('{ pas du json', /pas du JSON valide/));
  it('autre format', () => expectUntouched(JSON.stringify({ format: 'autre' }), /pas une sauvegarde/));
  it('schéma plus récent que l’appli', () =>
    expectUntouched(JSON.stringify({ format: 'guitare-perso', schemaVersion: 99, tables: {} }), /version plus récente/));

  it('donnée invalide, avec le chemin de l’erreur', async () => {
    const db = freshDb();
    await fill(db);
    const file = JSON.parse(serializeExport(await buildExport(db)));
    file.tables.songs[0].capo = 40;
    try {
      parseExport(JSON.stringify(file));
      expect.unreachable();
    } catch (e) {
      expect(e).toBeInstanceOf(ImportError);
      expect((e as ImportError).details.join('\n')).toContain('tables › songs › 0 › capo');
    }
    await expectUntouched(JSON.stringify(file), /données invalides/);
  });

  it('champ inconnu refusé plutôt qu’ignoré en silence', () => {
    const file = { format: 'guitare-perso', schemaVersion: 1, exportedAt: '2026-12-21T10:00:00.000Z', app: 'x', tables: { ...sampleTables(), inconnu: [] } };
    expect(() => parseExport(JSON.stringify(file))).toThrow(ImportError);
  });
});

describe('restauration atomique', () => {
  it('annule tout si une écriture échoue en cours de route', async () => {
    const db = freshDb();
    await fill(db);
    const before = serializeExport(await buildExport(db, new Date(0)));
    const file = parseExport(before);
    // Deux sessions avec le même identifiant : l'ajout échoue au milieu de la transaction.
    file.tables.sessions.push({ ...file.tables.sessions[0]! });
    await expect(restoreExport(db, file)).rejects.toThrow();
    expect(serializeExport(await buildExport(db, new Date(0)))).toBe(before);
  });
});

describe('migration du schéma 1 vers 2', () => {
  it('un export en schéma 1 s’importe et reçoit les préférences de pratique par défaut', async () => {
    const v1 = sampleTables();
    const { practice: _drop, ...song } = v1.songs[0]!;
    const file = { format: 'guitare-perso', schemaVersion: 1, exportedAt: '2026-12-21T10:00:00.000Z', app: 'Guitare perso 0.1.0', tables: { ...v1, songs: [song] } };
    const db = freshDb();
    await importFromText(db, JSON.stringify(file));
    expect((await db.songs.get('song-1'))!.practice).toEqual({ transpose: 0, simplify: false, scrollSpeed: 20 });
  });

  it('une base en version 1 est migrée à l’ouverture', async () => {
    const Dexie = (await import('dexie')).default;
    const name = `test-migration-${Date.now()}`;
    const old = new Dexie(name);
    old.version(1).stores({ songs: 'id, title, artist, status, difficulty, *chords, updatedAt' });
    const { practice: _p, ...song } = sampleTables().songs[0]!;
    await old.table('songs').add(song);
    old.close();
    const { createDb: make } = await import('./db');
    const db = make(name);
    dbs.push(db);
    expect((await db.songs.get('song-1'))!.practice).toEqual({ transpose: 0, simplify: false, scrollSpeed: 20 });
    expect(db.verno).toBe(SCHEMA_VERSION);
  });
});

describe('migration du schéma 2 vers 3', () => {
  it('un export en schéma 2 perd la latence d’étalonnage et garde le reste', async () => {
    const t = sampleTables();
    const settings = { ...t.settings[0]!, calibration: { ...t.settings[0]!.calibration!, latencyMs: 42 } };
    const file = { format: 'guitare-perso', schemaVersion: 2, exportedAt: '2026-12-21T10:00:00.000Z', app: 'Guitare perso 0.1.0', tables: { ...t, settings: [settings] } };
    const db = freshDb();
    await importFromText(db, JSON.stringify(file));
    expect((await db.settings.get('settings'))!.calibration).toEqual(t.settings[0]!.calibration);
  });

  it('une base en version 2 est migrée à l’ouverture', async () => {
    const Dexie = (await import('dexie')).default;
    const name = `test-migration-v2-${Date.now()}`;
    const old = new Dexie(name);
    old.version(2).stores({ settings: 'id' });
    await old.table('settings').add({ ...sampleTables().settings[0]!, calibration: { at: '2026-12-21T10:00:00.000Z', inputLevelDb: -20, noiseFloorDb: -60, latencyMs: 30 } });
    old.close();
    const { createDb: make } = await import('./db');
    const db = make(name);
    dbs.push(db);
    expect((await db.settings.get('settings'))!.calibration).toEqual({ at: '2026-12-21T10:00:00.000Z', inputLevelDb: -20, noiseFloorDb: -60 });
  });
});

describe('migration du schéma 4 vers 5', () => {
  const v4 = () => {
    const t = sampleTables();
    const { lastPracticedAt: _drop, ...song } = t.songs[0]!;
    return { ...t, songs: [song, { ...song, id: 'jamais-joue' }] };
  };
  const played = '2026-12-20T18:45:00.000Z';

  it('un export en schéma 4 reprend la dernière pratique depuis les séances', async () => {
    const db = freshDb();
    await importFromText(db, JSON.stringify({ format: 'guitare-perso', schemaVersion: 4, exportedAt: '2026-12-24T10:00:00.000Z', app: 'Guitare perso 0.1.0', tables: v4() }));
    expect((await db.songs.get('song-1'))!.lastPracticedAt).toBe(played);
    expect((await db.songs.get('jamais-joue'))!.lastPracticedAt).toBeNull();
  });

  it('une base en version 4 est migrée à l’ouverture sans rien perdre', async () => {
    const Dexie = (await import('dexie')).default;
    const { SCHEMA_HISTORY } = await import('./db');
    const name = `test-migration-v4-${Date.now()}`;
    const old = new Dexie(name);
    old.version(4).stores(SCHEMA_HISTORY[4]!);
    for (const [table, rows] of Object.entries(v4())) await old.table(table).bulkAdd(rows as unknown[]);
    old.close();
    const db = createDb(name);
    dbs.push(db);
    expect((await db.songs.get('song-1'))!.lastPracticedAt).toBe(played);
    expect((await db.songs.get('jamais-joue'))!.lastPracticedAt).toBeNull();
    expect(await db.sessions.toArray()).toEqual(sampleTables().sessions);
    expect(await db.scoreFiles.toArray()).toEqual(sampleTables().scoreFiles);
  });
});
