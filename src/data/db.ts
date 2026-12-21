import Dexie, { type EntityTable } from 'dexie';
import type {
  ChordProgress,
  CheckRecord,
  ExerciseProgress,
  LessonProgress,
  MetaEntry,
  PracticeSession,
  Playlist,
  Settings,
  Song,
  SongVersion,
} from './types';

export const DB_NAME = 'guitare-perso';

/** Version courante du schéma. Toute évolution ajoute une version et une migration dans `migrations.ts`. */
export const SCHEMA_VERSION = 1;

export type GuitareDb = Dexie & {
  settings: EntityTable<Settings, 'id'>;
  songs: EntityTable<Song, 'id'>;
  songVersions: EntityTable<SongVersion, 'id'>;
  playlists: EntityTable<Playlist, 'id'>;
  sessions: EntityTable<PracticeSession, 'id'>;
  exerciseProgress: EntityTable<ExerciseProgress, 'exerciseId'>;
  lessonProgress: EntityTable<LessonProgress, 'lessonId'>;
  chordProgress: EntityTable<ChordProgress, 'chordId'>;
  checks: EntityTable<CheckRecord, 'id'>;
  meta: EntityTable<MetaEntry, 'key'>;
};

/** Index Dexie par version de schéma. Ne jamais modifier une version publiée : en ajouter une. */
export const SCHEMA_HISTORY: Record<number, Record<string, string>> = {
  1: {
    settings: 'id',
    songs: 'id, title, artist, status, difficulty, *chords, updatedAt',
    songVersions: 'id, songId',
    playlists: 'id, name',
    sessions: 'id, startedAt, kind',
    exerciseProgress: 'exerciseId, nextReviewAt',
    lessonProgress: 'lessonId',
    chordProgress: 'chordId',
    checks: 'id, at, target',
    meta: 'key',
  },
};

export function createDb(name = DB_NAME): GuitareDb {
  const db = new Dexie(name) as GuitareDb;
  for (const [version, stores] of Object.entries(SCHEMA_HISTORY)) {
    db.version(Number(version)).stores(stores);
  }
  db.on('populate', (tx) => {
    tx.table('meta').add({ key: 'createdAt', value: new Date().toISOString() });
  });
  return db;
}

export const db = createDb();
