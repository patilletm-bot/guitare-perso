import { describe, expect, it } from 'vitest';
import { backupDue, type BackupState } from './backup';

const now = new Date('2026-12-24T12:00:00.000Z');
const ago = (d: number) => new Date(now.getTime() - d * 864e5).toISOString();
const seed = { origin: 'precharge' as const, createdAt: ago(30), updatedAt: ago(30) };
const state = (p: Partial<BackupState>): BackupState => ({ lastExportAt: null, snoozedUntil: null, sessions: [], songs: [seed], ...p });
const sessions = (...days: number[]) => days.map((d) => ({ endedAt: ago(d) }));

describe('rappel de sauvegarde', () => {
  it('rien à protéger : les morceaux préchargés ne comptent pas', () => expect(backupDue(state({}), now)).toBe(false));
  it('jamais sauvegardé : à partir de 3 changements', () => {
    expect(backupDue(state({ sessions: sessions(1, 2) }), now)).toBe(false);
    expect(backupDue(state({ sessions: sessions(1, 2), songs: [{ ...seed, updatedAt: ago(1) }] }), now)).toBe(true);
  });
  it('déjà sauvegardé : après 14 jours, et seulement s’il y a du nouveau', () => {
    expect(backupDue(state({ lastExportAt: ago(13), sessions: sessions(1) }), now)).toBe(false);
    expect(backupDue(state({ lastExportAt: ago(14), sessions: sessions(1) }), now)).toBe(true);
    expect(backupDue(state({ lastExportAt: ago(14), sessions: sessions(20) }), now)).toBe(false);
  });
  it('reporté : silence jusqu’à la date choisie', () => {
    expect(backupDue(state({ sessions: sessions(1, 2, 3), snoozedUntil: ago(-1) }), now)).toBe(false);
    expect(backupDue(state({ sessions: sessions(1, 2, 3), snoozedUntil: ago(1) }), now)).toBe(true);
  });
});
