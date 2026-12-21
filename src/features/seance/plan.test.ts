import { describe, expect, it } from 'vitest';
import { createDb } from '../../data/db';
import { applyPractice, emptyProgress } from '../exercices/progress';
import { whatsUpSong } from '../../content/whatsUp';
import { buildSessionRecord, dailyPlan, pickSong, saveFreeSession, saveSession } from './plan';

const now = new Date(2026, 11, 21, 19);

describe('séance du jour', () => {
  const wu = whatsUpSong(now.toISOString());
  it.each([7, 15, 25] as const)('%i minutes : durée exacte, échauffement d’abord, morceau à la fin', (m) => {
    const plan = dailyPlan(m, { progress: [], songs: [wu], lastSongId: null, now });
    expect(plan.steps.reduce((a, s) => a + s.minutes, 0)).toBe(m);
    expect(plan.steps[0]!.refId).toBe('mobilite');
    expect(plan.steps.at(-1)).toMatchObject({ kind: 'morceau', refId: wu.id });
    expect(plan.kind).toBe('seance-du-jour');
  });
  it('les exercices à revoir passent en premier', () => {
    const weak = applyPractice(emptyProgress('bends'), new Date(2026, 11, 18), 60, false);
    const plan = dailyPlan(15, { progress: [weak], songs: [wu], lastSongId: null, now });
    expect(plan.steps[1]).toMatchObject({ refId: 'bends', focus: expect.stringContaining('revoir') });
  });
  it('sans morceau, la dernière étape reste un exercice', () => {
    const plan = dailyPlan(7, { progress: [], songs: [], lastSongId: null, now });
    expect(plan.steps.at(-1)!.kind).toBe('exercice');
    expect(plan.steps.reduce((a, s) => a + s.minutes, 0)).toBe(7);
  });
  it('choix du morceau : le dernier ouvert, sinon un en cours, sinon What’s Up', () => {
    const wuNew = { ...wu, status: 'a-apprendre' as const };
    const a = { ...wu, id: 'a', status: 'maitrise' as const };
    const b = { ...wu, id: 'b', status: 'en-cours' as const };
    expect(pickSong([wuNew, a, b], 'a')!.id).toBe('a');
    expect(pickSong([wuNew, a, b], null)!.id).toBe('b');
    expect(pickSong([a, wuNew], null)!.id).toBe(wu.id);
  });
  it('enregistrement : séance, répétition espacée et morceau passé en cours', async () => {
    const db = createDb(`plan-${Math.random()}`);
    await db.songs.add({ ...wu, status: 'a-apprendre' });
    const plan = dailyPlan(7, { progress: [], songs: [{ ...wu, status: 'a-apprendre' }], lastSongId: null, now });
    const session = buildSessionRecord({ plan, startedAt: now, endedAt: new Date(now.getTime() + 420_000), doneSec: [60, 120, 240], done: [true, true, true], feeling: 4, notes: '', nextGoal: '' });
    expect(session.durationSec).toBe(420);
    await saveSession(db, session);
    expect(await db.sessions.count()).toBe(1);
    expect((await db.exerciseProgress.get(plan.steps[1]!.refId))?.practiceCount).toBe(1);
    expect((await db.songs.get(wu.id))?.status).toBe('en-cours');
    expect((await db.settings.get('settings'))?.lastSongId).toBe(wu.id);
  });
  it('séance libre du minuteur', async () => {
    const db = createDb(`libre-${Math.random()}`);
    const s = await saveFreeSession(db, { startedAt: now, durationSec: 600.4, focus: '  ', feeling: null, notes: 'impro' });
    expect(s).toMatchObject({ kind: 'libre', durationSec: 600, focus: 'Pratique libre', steps: [] });
    expect(new Date(s.endedAt).getTime() - now.getTime()).toBe(600_400);
    // Une séance libre passe la validation d'export.
    const { parseExport, buildExport } = await import('../../data/exportImport');
    const exp = await buildExport(db);
    expect(() => parseExport(JSON.stringify(exp))).not.toThrow();
  });
});
