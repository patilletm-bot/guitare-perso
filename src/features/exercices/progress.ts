import type { GuitareDb } from '../../data/db';
import type { ExerciseProgress } from '../../data/types';
import { DEFAULT_SETTINGS } from '../../data/settings';
import { EXERCISES, type Exercise } from '../../content/exercises';

/** Intervalles de révision (jours) par boîte de répétition espacée. */
export const BOX_DAYS = [1, 1, 2, 4, 7, 14] as const;

const NEUTRAL_MAX_BOX = 3;

export function emptyProgress(exerciseId: string): ExerciseProgress {
  return { exerciseId, practiceCount: 0, lastPracticedAt: null, bestCleanTempo: null, tempoHistory: [], box: 0, nextReviewAt: null };
}

/**
 * Enregistre une pratique. Propre : l'exercice monte d'une boîte et revient plus tard.
 * Pas propre : il redescend et revient dès le lendemain (point faible récent).
 * Fait en séance, sans bilan : il monte aussi, mais jamais au-delà de la boîte NEUTRAL_MAX_BOX,
 * pour que les séances suivantes laissent la place à d'autres exercices.
 */
export function applyPractice(p: ExerciseProgress, at: Date, bpm: number | null, clean: boolean | null): ExerciseProgress {
  const box = clean === null ? Math.max(p.box, Math.min(NEUTRAL_MAX_BOX, p.box + 1)) : clean ? Math.min(BOX_DAYS.length - 1, p.box + 1) : Math.max(0, p.box - 2);
  const next = new Date(at.getFullYear(), at.getMonth(), at.getDate() + BOX_DAYS[box]!);
  const history = bpm === null || clean === null ? p.tempoHistory : [...p.tempoHistory, { at: at.toISOString(), bpm, clean }].slice(-50);
  const best = bpm !== null && clean ? Math.max(p.bestCleanTempo ?? 0, bpm) : p.bestCleanTempo;
  return {
    ...p,
    practiceCount: p.practiceCount + 1,
    lastPracticedAt: at.toISOString(),
    tempoHistory: history,
    bestCleanTempo: best,
    box,
    nextReviewAt: next.toISOString(),
  };
}

export async function recordPractice(db: GuitareDb, exerciseId: string, bpm: number | null, clean: boolean | null, at = new Date()): Promise<void> {
  await db.transaction('rw', db.exerciseProgress, db.settings, async () => {
    const current = (await db.exerciseProgress.get(exerciseId)) ?? emptyProgress(exerciseId);
    await db.exerciseProgress.put(applyPractice(current, at, bpm, clean));
    const settings = (await db.settings.get('settings')) ?? DEFAULT_SETTINGS;
    await db.settings.put({ ...settings, lastExerciseId: exerciseId });
  });
}

/** L'échauffement ouvre déjà chaque séance : il n'est jamais proposé en plus. */
export const WARMUP_ID = 'mobilite';

/**
 * Suggestion du jour : d'abord les exercices à revoir (échéance passée), en commençant par les points faibles
 * (boîte la plus basse) ; sinon le premier exercice jamais pratiqué, dans l'ordre de la bibliothèque.
 */
export function suggestExercises(progress: readonly ExerciseProgress[], now: Date, count = 3, exercises: readonly Exercise[] = EXERCISES): Exercise[] {
  const byId = new Map(progress.map((p) => [p.exerciseId, p]));
  const due = exercises
    .filter((e) => {
      const p = byId.get(e.id);
      return e.id !== WARMUP_ID && p?.nextReviewAt && new Date(p.nextReviewAt) <= now;
    })
    .sort((a, b) => byId.get(a.id)!.box - byId.get(b.id)!.box || byId.get(a.id)!.nextReviewAt!.localeCompare(byId.get(b.id)!.nextReviewAt!));
  const fresh = exercises.filter((e) => !byId.has(e.id) && e.id !== WARMUP_ID);
  return [...due, ...fresh].slice(0, count);
}
