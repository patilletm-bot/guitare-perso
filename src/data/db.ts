import Dexie, { type EntityTable, type Transaction } from 'dexie';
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
  ScoreFile,
} from './types';

export const DB_NAME = 'guitare-perso';

/** Version courante du schéma. Toute évolution ajoute une version et une migration dans `migrations.ts`. */
export const SCHEMA_VERSION = 4;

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
  scoreFiles: EntityTable<ScoreFile, 'id'>;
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
  // Version 2 : préférences de pratique par morceau (song.practice). Index inchangés.
  2: {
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
  // Version 3 : l'étalonnage du micro ne garde plus de latence (jamais mesurée ni utilisée). Index inchangés.
  3: {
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
  // Version 4 : partitions Guitar Pro / MusicXML importées (table scoreFiles).
  4: {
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
    scoreFiles: 'id, songId',
  },
};

export const DEFAULT_PRACTICE = { transpose: 0, simplify: false, scrollSpeed: 20 } as const;

/** Migrations de données exécutées par Dexie à l'ouverture d'une base plus ancienne. */
const UPGRADES: Record<number, (tx: Transaction) => Promise<unknown>> = {
  2: (tx) =>
    tx.table('songs').toCollection().modify((song: Record<string, unknown>) => {
      if (!song.practice) song.practice = { ...DEFAULT_PRACTICE };
    }),
  3: (tx) =>
    tx.table('settings').toCollection().modify((s: { calibration?: Record<string, unknown> | null }) => {
      if (s.calibration) delete s.calibration.latencyMs;
    }),
};

export function createDb(name = DB_NAME): GuitareDb {
  const db = new Dexie(name) as GuitareDb;
  for (const [version, stores] of Object.entries(SCHEMA_HISTORY)) {
    const v = db.version(Number(version)).stores(stores);
    const upgrade = UPGRADES[Number(version)];
    if (upgrade) v.upgrade(upgrade);
  }
  db.on('populate', (tx) => {
    tx.table('meta').add({ key: 'createdAt', value: new Date().toISOString() });
  });
  return db;
}

export const db = createDb();
