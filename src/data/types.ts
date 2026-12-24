/**
 * Types des données personnelles stockées sur l'appareil.
 * Toutes les dates sont des chaînes ISO 8601 pour que l'export JSON
 * puis l'import restituent des valeurs strictement identiques.
 */

export type TextScale = 1 | 1.15 | 1.3;
export type TuningId = 'standard' | 'drop-d' | 'demi-ton-bas' | 'drop-c';

/** Étalonnage du micro (étape 5) : sert à régler les seuils de détection d'attaque. */
export interface Calibration {
  at: string;
  /** Niveau typique d'une corde pincée, en dB. */
  inputLevelDb: number;
  /** Bruit de fond de la pièce, en dB. */
  noiseFloorDb: number;
}

export interface Settings {
  id: 'settings';
  textScale: TextScale;
  weeklyGoalMinutes: number;
  weeklyGoalSessions: number;
  leftHanded: boolean;
  preferredTuning: TuningId;
  calibration: Calibration | null;
  lastSongId: string | null;
  lastExerciseId: string | null;
  lastExportAt: string | null;
}

export type SongStatus = 'a-apprendre' | 'en-cours' | 'maitrise';
export type SongOrigin = 'precharge' | 'importe' | 'saisi';

export interface SongPracticePrefs {
  /** Transposition affichée en demi-tons (-11 à 11). */
  transpose: number;
  /** Affiche les accords simplifiés (signalés par un astérisque). */
  simplify: boolean;
  /** Vitesse de défilement en pixels par seconde au tempo de travail. */
  scrollSpeed: number;
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  key: string | null;
  capo: number;
  tuning: TuningId;
  originalTempo: number | null;
  workTempo: number | null;
  difficulty: 1 | 2 | 3 | 4 | 5;
  status: SongStatus;
  progress: number;
  notes: string;
  nextStep: string;
  favorite: boolean;
  tags: string[];
  chords: string[];
  origin: SongOrigin;
  practice: SongPracticePrefs;
  /** Dernière fois que le morceau a été joué dans l'appli. */
  lastPracticedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type SongLine =
  | { kind: 'chords'; text: string }
  | { kind: 'lyrics'; text: string }
  | { kind: 'tab'; text: string }
  | { kind: 'text'; text: string }
  | { kind: 'empty' };

export interface SongSection {
  name: string;
  lines: SongLine[];
}

export interface CleanupChange {
  line: number;
  action: string;
  before: string;
  after: string;
  reverted: boolean;
}

export interface SongVersion {
  id: string;
  songId: string;
  label: string;
  source: string;
  importedAt: string;
  rawText: string;
  sections: SongSection[];
  cleanupLog: CleanupChange[];
  personalCorrections: string;
  reliability: 1 | 2 | 3 | 4 | 5 | null;
  active: boolean;
}

export interface Playlist {
  id: string;
  name: string;
  kind: 'playlist' | 'setlist';
  songIds: string[];
  createdAt: string;
}

export type SessionStepKind = 'exercice' | 'lecon' | 'morceau' | 'routine';

export interface SessionStep {
  kind: SessionStepKind;
  refId: string;
  label: string;
  plannedSec: number;
  doneSec: number;
  tempo: number | null;
  done: boolean;
}

export interface PracticeSession {
  id: string;
  startedAt: string;
  endedAt: string;
  durationSec: number;
  kind: 'seance-du-jour' | 'routine' | 'libre';
  routineId: string | null;
  focus: string;
  steps: SessionStep[];
  feeling: 1 | 2 | 3 | 4 | 5 | null;
  notes: string;
  nextGoal: string;
}

export interface TempoEntry {
  at: string;
  bpm: number;
  clean: boolean;
}

export interface ExerciseProgress {
  exerciseId: string;
  practiceCount: number;
  lastPracticedAt: string | null;
  bestCleanTempo: number | null;
  tempoHistory: TempoEntry[];
  box: number;
  nextReviewAt: string | null;
}

export interface LessonProgress {
  lessonId: string;
  viewedAt: string | null;
  testPassedAt: string | null;
  notes: string;
}

export interface ChordProgress {
  chordId: string;
  favorite: boolean;
  mastered: boolean;
  lastCheckedAt: string | null;
}

export type StringResult = 'juste' | 'fausse' | 'etouffee' | 'manquante' | 'incertaine';

export interface CheckRecord {
  id: string;
  at: string;
  kind: 'accord' | 'note';
  target: string;
  perString: { string: number; result: StringResult; cents: number | null; confidence: number }[];
  causeId: string | null;
}

export interface MetaEntry {
  key: string;
  value: string;
}

/** Fichier de partition (Guitar Pro, MusicXML) importé par l'utilisateur, gardé tel quel en base64. */
export interface ScoreFile {
  id: string;
  songId: string;
  name: string;
  format: 'gp3' | 'gp4' | 'gp5' | 'gpx' | 'gp' | 'musicxml';
  sizeBytes: number;
  dataBase64: string;
  importedAt: string;
  /** Piste affichée en dernier (index dans la partition). */
  trackIndex: number;
}

/**
 * Enregistrement audio importé par l'utilisateur (MP3…). Le contenu est dans `audioData`, à part,
 * pour ne pas réécrire tout le fichier à chaque réglage de vitesse ou de boucle.
 */
export interface AudioTrack {
  id: string;
  songId: string;
  name: string;
  sizeBytes: number;
  durationSec: number;
  importedAt: string;
  /** Vitesse de lecture, 1 = normale. */
  speed: number;
  loopStart: number | null;
  loopEnd: number | null;
}

export interface AudioData {
  id: string;
  blob: Blob;
}

export interface Tables {
  settings: Settings;
  songs: Song;
  songVersions: SongVersion;
  playlists: Playlist;
  sessions: PracticeSession;
  exerciseProgress: ExerciseProgress;
  lessonProgress: LessonProgress;
  chordProgress: ChordProgress;
  checks: CheckRecord;
  meta: MetaEntry;
  scoreFiles: ScoreFile;
}

export type TableName = keyof Tables;

export const TABLE_NAMES: readonly TableName[] = [
  'settings',
  'songs',
  'songVersions',
  'playlists',
  'sessions',
  'exerciseProgress',
  'lessonProgress',
  'chordProgress',
  'checks',
  'meta',
  'scoreFiles',
] as const;

/** Tables qui restent sur l'appareil : trop lourdes pour l'export JSON, et l'utilisateur possède déjà les fichiers. */
export const DEVICE_ONLY_TABLES = ['audioTracks', 'audioData'] as const;
