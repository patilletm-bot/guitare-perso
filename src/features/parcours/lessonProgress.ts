import type { GuitareDb } from '../../data/db';
import type { LessonProgress } from '../../data/types';
import { MILESTONES, type Milestone } from '../../content/parcours';

export function emptyLesson(lessonId: string): LessonProgress {
  return { lessonId, viewedAt: null, testPassedAt: null, notes: '' };
}

export async function markLessonViewed(db: GuitareDb, lessonId: string, at = new Date()): Promise<void> {
  await db.transaction('rw', db.lessonProgress, async () => {
    const p = (await db.lessonProgress.get(lessonId)) ?? emptyLesson(lessonId);
    if (!p.viewedAt) await db.lessonProgress.put({ ...p, viewedAt: at.toISOString() });
  });
}

/** Le test d'un jalon est stocké sous l'identifiant « <jalon>:test ». */
export const testKey = (milestoneId: string) => `${milestoneId}:test`;

export async function setMilestoneValidated(db: GuitareDb, milestoneId: string, validated: boolean, at = new Date()): Promise<void> {
  const key = testKey(milestoneId);
  await db.transaction('rw', db.lessonProgress, async () => {
    const p = (await db.lessonProgress.get(key)) ?? emptyLesson(key);
    await db.lessonProgress.put({ ...p, testPassedAt: validated ? at.toISOString() : null });
  });
}

export type MilestoneState = 'valide' | 'commence' | 'nouveau';

export function milestoneState(m: Milestone, progress: Map<string, LessonProgress>): MilestoneState {
  if (progress.get(testKey(m.id))?.testPassedAt) return 'valide';
  if (m.lessons.some((l) => progress.get(l.id)?.viewedAt)) return 'commence';
  return 'nouveau';
}

/** Jalon recommandé : le premier non validé dans l'ordre. Rien n'est verrouillé pour autant. */
export function recommendedMilestone(progress: Map<string, LessonProgress>): Milestone | null {
  return MILESTONES.find((m) => milestoneState(m, progress) !== 'valide') ?? null;
}
