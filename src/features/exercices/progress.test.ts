import { describe, expect, it } from 'vitest';
import { applyPractice, emptyProgress, recordPractice, suggestExercises } from './progress';
import { buildRoutineSession, saveRoutineSession } from './routineSession';
import { createDb } from '../../data/db';
import { ROUTINES } from '../../content/routines';
import { EXERCISES } from '../../content/exercises';

const day = (d: number) => new Date(2026, 11, d, 20);

describe('progression par exercice', () => {
  it('propre : meilleur tempo mis à jour et révision plus tard', () => {
    let p = applyPractice(emptyProgress('x'), day(1), 70, true);
    p = applyPractice(p, day(2), 76, true);
    expect(p).toMatchObject({ practiceCount: 2, bestCleanTempo: 76, box: 2 });
    expect(new Date(p.nextReviewAt!)).toEqual(new Date(2026, 11, 4));
  });
  it('pas propre : le meilleur tempo ne bouge pas, retour dès le lendemain', () => {
    let p = applyPractice(emptyProgress('x'), day(1), 70, true);
    p = applyPractice(p, day(1), 70, true);
    p = applyPractice(p, day(2), 90, false);
    expect(p.bestCleanTempo).toBe(70);
    expect(p.box).toBe(0);
    expect(new Date(p.nextReviewAt!)).toEqual(new Date(2026, 11, 3));
    expect(p.tempoHistory.at(-1)).toMatchObject({ bpm: 90, clean: false });
  });
  it('suggestion : exercices à revoir d’abord (points faibles en tête), puis jamais essayés', () => {
    const weak = applyPractice(emptyProgress('araignee'), day(1), 50, false);
    const ok = applyPractice(applyPractice(emptyProgress('chromatique-1234'), day(1), 60, true), day(1), 60, true);
    const later = applyPractice(emptyProgress('bends'), day(10), null, true);
    const s = suggestExercises([ok, weak, later], day(5), 4).map((e) => e.id);
    expect(s.slice(0, 2)).toEqual(['araignee', 'chromatique-1234']);
    expect(s).not.toContain('bends');
    expect(s).not.toContain('mobilite');
    expect(s[2]).toBe(EXERCISES.find((e) => !['mobilite', 'araignee', 'chromatique-1234', 'bends'].includes(e.id))!.id);
  });
  it('enregistre en base et retient le dernier exercice', async () => {
    const db = createDb('test-progress');
    await recordPractice(db, 'palm-muting', 80, true, day(3));
    expect((await db.exerciseProgress.get('palm-muting'))!.bestCleanTempo).toBe(80);
    expect((await db.settings.get('settings'))!.lastExerciseId).toBe('palm-muting');
    db.close();
    await db.delete();
  });
});

describe('séance de routine', () => {
  it('enregistre la durée réelle et les étapes faites', async () => {
    const routine = ROUTINES[0]!;
    const session = buildRoutineSession({
      routine, startedAt: day(4), endedAt: day(4), doneSec: [60, 121.4, 90, 130], done: [true, true, false, true], feeling: 4, notes: 'ok', nextGoal: '',
    });
    expect(session).toMatchObject({ kind: 'routine', routineId: 'express-7', durationSec: 401, feeling: 4 });
    expect(session.steps.map((s) => s.done)).toEqual([true, true, false, true]);
    const db = createDb('test-routine');
    await saveRoutineSession(db, session);
    expect(await db.sessions.count()).toBe(1);
    expect((await db.exerciseProgress.get('changements-accords'))).toBeUndefined();
    expect((await db.exerciseProgress.get('rythme-whatsup'))!.practiceCount).toBe(1);
    db.close();
    await db.delete();
  });
});
