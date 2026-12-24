import { describe, expect, it } from 'vitest';
import type { ExerciseProgress } from '../../data/types';
import { EXERCISES } from '../../content/exercises';
import { applyPractice, emptyProgress } from '../exercices/progress';
import { DAILY_DURATIONS, dailyPlan } from './plan';

const at = (d: number) => new Date(2026, 11, d, 20);

describe('séance du jour au fil des jours', () => {
  it.each(DAILY_DURATIONS)('%i minutes, un mois d’affilée : échauffement jamais en double, exercices variés', (minutes) => {
    const progress = new Map<string, ExerciseProgress>();
    const seen = new Set<string>();
    for (let d = 1; d <= 30; d++) {
      const plan = dailyPlan(minutes, { progress: [...progress.values()], songs: [], lastSongId: null, now: at(d) });
      const ids = plan.steps.map((s) => s.refId);
      expect(new Set(ids).size, `jour ${d} : ${ids.join(', ')}`).toBe(ids.length);
      for (const id of ids) {
        seen.add(id);
        progress.set(id, applyPractice(progress.get(id) ?? emptyProgress(id), at(d), null, null));
      }
    }
    expect(seen.size).toBeGreaterThan(8);
  });

  it('tous les exercices déjà faits, aucun à revoir : la séance se compose quand même', () => {
    const progress = EXERCISES.map((e) => applyPractice(emptyProgress(e.id), at(5), 60, true));
    const plan = dailyPlan(25, { progress, songs: [], lastSongId: null, now: at(5) });
    expect(plan.steps).toHaveLength(5);
  });
});
