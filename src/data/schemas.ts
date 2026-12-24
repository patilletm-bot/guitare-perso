import { z } from 'zod';

/** Schémas de validation de l'export, alignés sur `types.ts` (version 2). */

const isoDate = z.iso.datetime({ offset: true });
const rating = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]);
const tuning = z.enum(['standard', 'drop-d', 'demi-ton-bas', 'drop-c']);

export const settingsSchema = z.strictObject({
  id: z.literal('settings'),
  textScale: z.union([z.literal(1), z.literal(1.15), z.literal(1.3)]),
  weeklyGoalMinutes: z.number().int().min(0).max(10_000),
  weeklyGoalSessions: z.number().int().min(0).max(100),
  leftHanded: z.boolean(),
  preferredTuning: tuning,
  calibration: z
    .strictObject({
      at: isoDate,
      inputLevelDb: z.number(),
      noiseFloorDb: z.number(),
    })
    .nullable(),
  lastSongId: z.string().nullable(),
  lastExerciseId: z.string().nullable(),
  lastExportAt: isoDate.nullable(),
});

export const songSchema = z.strictObject({
  id: z.string().min(1),
  title: z.string(),
  artist: z.string(),
  key: z.string().nullable(),
  capo: z.number().int().min(0).max(12),
  tuning,
  originalTempo: z.number().positive().nullable(),
  workTempo: z.number().positive().nullable(),
  difficulty: rating,
  status: z.enum(['a-apprendre', 'en-cours', 'maitrise']),
  progress: z.number().min(0).max(100),
  notes: z.string(),
  nextStep: z.string(),
  favorite: z.boolean(),
  tags: z.array(z.string()),
  chords: z.array(z.string()),
  origin: z.enum(['precharge', 'importe', 'saisi']),
  practice: z.strictObject({
    transpose: z.number().int().min(-11).max(11),
    simplify: z.boolean(),
    scrollSpeed: z.number().min(0).max(200),
  }),
  lastPracticedAt: isoDate.nullable(),
  createdAt: isoDate,
  updatedAt: isoDate,
});

const songLine = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('chords'), text: z.string() }),
  z.strictObject({ kind: z.literal('lyrics'), text: z.string() }),
  z.strictObject({ kind: z.literal('tab'), text: z.string() }),
  z.strictObject({ kind: z.literal('text'), text: z.string() }),
  z.strictObject({ kind: z.literal('empty') }),
]);

export const songVersionSchema = z.strictObject({
  id: z.string().min(1),
  songId: z.string().min(1),
  label: z.string(),
  source: z.string(),
  importedAt: isoDate,
  rawText: z.string(),
  sections: z.array(z.strictObject({ name: z.string(), lines: z.array(songLine) })),
  cleanupLog: z.array(
    z.strictObject({
      line: z.number().int(),
      action: z.string(),
      before: z.string(),
      after: z.string(),
      reverted: z.boolean(),
    }),
  ),
  personalCorrections: z.string(),
  reliability: rating.nullable(),
  active: z.boolean(),
});

export const playlistSchema = z.strictObject({
  id: z.string().min(1),
  name: z.string(),
  kind: z.enum(['playlist', 'setlist']),
  songIds: z.array(z.string()),
  createdAt: isoDate,
});

export const sessionSchema = z.strictObject({
  id: z.string().min(1),
  startedAt: isoDate,
  endedAt: isoDate,
  durationSec: z.number().min(0),
  kind: z.enum(['seance-du-jour', 'routine', 'libre']),
  routineId: z.string().nullable(),
  focus: z.string(),
  steps: z.array(
    z.strictObject({
      kind: z.enum(['exercice', 'lecon', 'morceau', 'routine']),
      refId: z.string(),
      label: z.string(),
      plannedSec: z.number().min(0),
      doneSec: z.number().min(0),
      tempo: z.number().positive().nullable(),
      done: z.boolean(),
    }),
  ),
  feeling: rating.nullable(),
  notes: z.string(),
  nextGoal: z.string(),
});

export const exerciseProgressSchema = z.strictObject({
  exerciseId: z.string().min(1),
  practiceCount: z.number().int().min(0),
  lastPracticedAt: isoDate.nullable(),
  bestCleanTempo: z.number().positive().nullable(),
  tempoHistory: z.array(z.strictObject({ at: isoDate, bpm: z.number().positive(), clean: z.boolean() })),
  box: z.number().int().min(0),
  nextReviewAt: isoDate.nullable(),
});

export const lessonProgressSchema = z.strictObject({
  lessonId: z.string().min(1),
  viewedAt: isoDate.nullable(),
  testPassedAt: isoDate.nullable(),
  notes: z.string(),
});

export const chordProgressSchema = z.strictObject({
  chordId: z.string().min(1),
  favorite: z.boolean(),
  mastered: z.boolean(),
  lastCheckedAt: isoDate.nullable(),
});

export const checkSchema = z.strictObject({
  id: z.string().min(1),
  at: isoDate,
  kind: z.enum(['accord', 'note']),
  target: z.string(),
  perString: z.array(
    z.strictObject({
      string: z.number().int().min(1).max(6),
      result: z.enum(['juste', 'fausse', 'etouffee', 'manquante', 'incertaine']),
      cents: z.number().nullable(),
      confidence: z.number().min(0).max(1),
    }),
  ),
  causeId: z.string().nullable(),
});

export const metaSchema = z.strictObject({ key: z.string().min(1), value: z.string() });

export const scoreFileSchema = z.strictObject({
  id: z.string().min(1),
  songId: z.string().min(1),
  name: z.string(),
  format: z.enum(['gp3', 'gp4', 'gp5', 'gpx', 'gp', 'musicxml']),
  sizeBytes: z.number().int().min(0),
  dataBase64: z.string().regex(/^[A-Za-z0-9+/]*={0,2}$/, 'base64 attendu'),
  importedAt: isoDate,
  trackIndex: z.number().int().min(0),
});

export const EXPORT_FORMAT = 'guitare-perso';

export const exportFileSchema = z.strictObject({
  format: z.literal(EXPORT_FORMAT),
  schemaVersion: z.literal(5),
  exportedAt: isoDate,
  app: z.string(),
  tables: z.strictObject({
    settings: z.array(settingsSchema).max(1),
    songs: z.array(songSchema),
    songVersions: z.array(songVersionSchema),
    playlists: z.array(playlistSchema),
    sessions: z.array(sessionSchema),
    exerciseProgress: z.array(exerciseProgressSchema),
    lessonProgress: z.array(lessonProgressSchema),
    chordProgress: z.array(chordProgressSchema),
    checks: z.array(checkSchema),
    meta: z.array(metaSchema),
    scoreFiles: z.array(scoreFileSchema),
  }),
});

export type ExportFile = z.infer<typeof exportFileSchema>;
