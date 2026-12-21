import type { GuitareDb } from '../../data/db';
import type { PracticeSession, SessionStep } from '../../data/types';
import { newId } from '../../data/ids';
import type { Routine } from '../../content/routines';
import { getExercise } from '../../content/exercises';
import { recordPractice } from './progress';

export function buildRoutineSession(params: {
  routine: Routine;
  startedAt: Date;
  endedAt: Date;
  doneSec: number[];
  done: boolean[];
  feeling: PracticeSession['feeling'];
  notes: string;
  nextGoal: string;
}): PracticeSession {
  const steps: SessionStep[] = params.routine.steps.map((s, i) => ({
    kind: 'exercice',
    refId: s.exerciseId,
    label: getExercise(s.exerciseId)?.title ?? s.exerciseId,
    plannedSec: s.minutes * 60,
    doneSec: Math.round(params.doneSec[i] ?? 0),
    tempo: null,
    done: !!params.done[i],
  }));
  return {
    id: newId(),
    startedAt: params.startedAt.toISOString(),
    endedAt: params.endedAt.toISOString(),
    durationSec: steps.reduce((a, s) => a + s.doneSec, 0),
    kind: 'routine',
    routineId: params.routine.id,
    focus: params.routine.title,
    steps,
    feeling: params.feeling,
    notes: params.notes,
    nextGoal: params.nextGoal,
  };
}

export async function saveRoutineSession(db: GuitareDb, session: PracticeSession): Promise<void> {
  await db.sessions.add(session);
  for (const step of session.steps) {
    if (step.done) await recordPractice(db, step.refId, null, null, new Date(session.endedAt));
  }
}
