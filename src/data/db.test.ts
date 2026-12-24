import { describe, expect, it } from 'vitest';
import { createDb, SCHEMA_HISTORY, SCHEMA_VERSION } from './db';
import { getSettings, updateSettings, DEFAULT_SETTINGS } from './settings';
import { DEVICE_ONLY_TABLES, TABLE_NAMES } from './types';

describe('base locale', () => {
  it('la dernière version de l’historique est la version courante et couvre toutes les tables', () => {
    const versions = Object.keys(SCHEMA_HISTORY).map(Number);
    expect(Math.max(...versions)).toBe(SCHEMA_VERSION);
    expect(Object.keys(SCHEMA_HISTORY[SCHEMA_VERSION]!).sort()).toEqual([...TABLE_NAMES, ...DEVICE_ONLY_TABLES].sort());
  });

  it('enregistre la date de création à la première ouverture', async () => {
    const db = createDb('test-populate');
    await db.open();
    expect(db.verno).toBe(SCHEMA_VERSION);
    const created = await db.meta.get('createdAt');
    expect(created?.value).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    db.close();
    await db.delete();
  });

  it('réglages : valeurs par défaut puis mise à jour partielle', async () => {
    const db = createDb('test-settings');
    expect(await getSettings(db)).toEqual(DEFAULT_SETTINGS);
    await updateSettings(db, { weeklyGoalMinutes: 150 });
    await updateSettings(db, { textScale: 1.3 });
    expect(await getSettings(db)).toEqual({ ...DEFAULT_SETTINGS, weeklyGoalMinutes: 150, textScale: 1.3 });
    db.close();
    await db.delete();
  });
});
