import type { Routine } from '../../content/routines';
import type { PracticeSession } from '../../data/types';
import { buildSessionRecord, routinePlan, saveSession } from '../seance/plan';

/** Séance issue d'une routine (enveloppe du lecteur de séance générique). */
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
  const { routine, ...rest } = params;
  return buildSessionRecord({ plan: routinePlan(routine), ...rest });
}

export const saveRoutineSession = saveSession;
