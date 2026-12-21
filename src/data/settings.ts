import type { GuitareDb } from './db';
import type { Settings } from './types';

export const DEFAULT_SETTINGS: Settings = {
  id: 'settings',
  textScale: 1,
  weeklyGoalMinutes: 90,
  weeklyGoalSessions: 5,
  leftHanded: false,
  preferredTuning: 'standard',
  calibration: null,
  lastSongId: null,
  lastExerciseId: null,
  lastExportAt: null,
};

export async function getSettings(db: GuitareDb): Promise<Settings> {
  return (await db.settings.get('settings')) ?? DEFAULT_SETTINGS;
}

export async function updateSettings(db: GuitareDb, patch: Partial<Omit<Settings, 'id'>>): Promise<void> {
  await db.transaction('rw', db.settings, async () => {
    const current = await getSettings(db);
    await db.settings.put({ ...current, ...patch, id: 'settings' });
  });
}
