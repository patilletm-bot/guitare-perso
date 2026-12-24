import type { GuitareDb } from '../../data/db';
import { buildExport, exportFileName, serializeExport } from '../../data/exportImport';
import { updateSettings } from '../../data/settings';
import type { PracticeSession, Song } from '../../data/types';

export const REMIND_AFTER_DAYS = 14;
export const SNOOZE_DAYS = 7;
/** Avant le premier export, on attend qu'il y ait un peu de travail à protéger. */
export const FIRST_REMINDER_CHANGES = 3;
export const SNOOZE_KEY = 'backupSnoozedUntil';
const DAY_MS = 864e5;

export interface BackupState {
  lastExportAt: string | null;
  snoozedUntil: string | null;
  sessions: readonly Pick<PracticeSession, 'endedAt'>[];
  songs: readonly Pick<Song, 'createdAt' | 'updatedAt' | 'origin'>[];
}

/** Séances et morceaux ajoutés ou modifiés depuis `since` (depuis toujours si null). */
export function changesSince(state: Pick<BackupState, 'sessions' | 'songs'>, since: string | null): number {
  const after = since ?? '';
  const songs = state.songs.filter((s) => s.updatedAt > after && (s.origin !== 'precharge' || s.updatedAt !== s.createdAt));
  return songs.length + state.sessions.filter((s) => s.endedAt > after).length;
}

/** Faut-il proposer une sauvegarde sur l'accueil ? */
export function backupDue(state: BackupState, now: Date): boolean {
  if (state.snoozedUntil && state.snoozedUntil > now.toISOString()) return false;
  const changes = changesSince(state, state.lastExportAt);
  if (!state.lastExportAt) return changes >= FIRST_REMINDER_CHANGES;
  return changes > 0 && now.getTime() - new Date(state.lastExportAt).getTime() >= REMIND_AFTER_DAYS * DAY_MS;
}

export async function snoozeBackup(db: GuitareDb, now = new Date()): Promise<void> {
  await db.meta.put({ key: SNOOZE_KEY, value: new Date(now.getTime() + SNOOZE_DAYS * DAY_MS).toISOString() });
}

export async function prepareBackup(db: GuitareDb, now = new Date()): Promise<{ name: string; text: string }> {
  return { name: exportFileName(now), text: serializeExport(await buildExport(db, now)) };
}

export async function markExported(db: GuitareDb, now = new Date()): Promise<void> {
  await updateSettings(db, { lastExportAt: now.toISOString() });
}
