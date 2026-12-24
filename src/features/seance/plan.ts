import type { GuitareDb } from '../../data/db';
import type { ExerciseProgress, PracticeSession, SessionStep, Song } from '../../data/types';
import { newId } from '../../data/ids';
import { DEFAULT_SETTINGS } from '../../data/settings';
import { EXERCISES, getExercise } from '../../content/exercises';
import type { Routine } from '../../content/routines';
import { WARMUP_ID, recordPractice, suggestExercises } from '../exercices/progress';
import { WHATS_UP_ID } from '../../content/whatsUp';

/** Étape d'une séance guidée : un exercice ou un morceau, avec sa durée prévue. */
export interface PlanStep {
  kind: 'exercice' | 'morceau';
  refId: string;
  label: string;
  minutes: number;
  focus: string;
}

export interface SessionPlan {
  kind: PracticeSession['kind'];
  routineId: string | null;
  title: string;
  description: string;
  steps: PlanStep[];
}

export function routinePlan(routine: Routine): SessionPlan {
  return {
    kind: 'routine',
    routineId: routine.id,
    title: routine.title,
    description: routine.description,
    steps: routine.steps.map((s) => ({ kind: 'exercice', refId: s.exerciseId, label: getExercise(s.exerciseId)?.title ?? s.exerciseId, minutes: s.minutes, focus: s.focus })),
  };
}

export const DAILY_DURATIONS = [7, 15, 25] as const;
export type DailyDuration = (typeof DAILY_DURATIONS)[number];

/** Répartition des minutes : échauffement, exercices, morceau (le morceau toujours en dernier). */
const LAYOUT: Record<DailyDuration, { warmup: number; exercises: number[]; song: number }> = {
  7: { warmup: 1, exercises: [2], song: 4 },
  15: { warmup: 2, exercises: [4, 3], song: 6 },
  25: { warmup: 2, exercises: [5, 5, 3], song: 10 },
};

/** Morceau à travailler : le dernier ouvert, sinon un morceau en cours, sinon What's Up, sinon le premier. */
export function pickSong(songs: readonly Song[], lastSongId: string | null): Song | null {
  return (
    songs.find((s) => s.id === lastSongId) ??
    songs.find((s) => s.status === 'en-cours') ??
    songs.find((s) => s.id === WHATS_UP_ID) ??
    songs.find((s) => s.status !== 'maitrise') ??
    songs[0] ??
    null
  );
}

/**
 * Séance du jour : échauffement, exercices choisis par la répétition espacée
 * (points faibles à revoir d'abord, puis nouveautés), puis le morceau en cours.
 */
export function dailyPlan(minutes: DailyDuration, ctx: { progress: readonly ExerciseProgress[]; songs: readonly Song[]; lastSongId: string | null; now: Date }): SessionPlan {
  const layout = LAYOUT[minutes];
  const song = pickSong(ctx.songs, ctx.lastSongId);
  const wanted = layout.exercises.length + 1;
  const picks = suggestExercises(ctx.progress, ctx.now, wanted);
  if (picks.length < wanted) {
    // Tout a déjà été essayé et peu d'exercices sont à revoir : on complète avec les moins récemment travaillés.
    const last = (id: string) => ctx.progress.find((p) => p.exerciseId === id)?.lastPracticedAt ?? '';
    const rest = EXERCISES.filter((e) => e.id !== WARMUP_ID && !picks.includes(e)).sort((a, b) => last(a.id).localeCompare(last(b.id)));
    picks.push(...rest.slice(0, wanted - picks.length));
  }
  const steps: PlanStep[] = [{ kind: 'exercice', refId: WARMUP_ID, label: getExercise(WARMUP_ID)!.title, minutes: layout.warmup, focus: 'Réveiller les mains' }];
  layout.exercises.forEach((m, i) => {
    const e = picks[i]!;
    const p = ctx.progress.find((x) => x.exerciseId === e.id);
    steps.push({ kind: 'exercice', refId: e.id, label: e.title, minutes: m, focus: p ? 'À revoir : point travaillé récemment' : 'Nouveau pour toi' });
  });
  if (song) {
    steps.push({ kind: 'morceau', refId: song.id, label: song.title, minutes: layout.song, focus: song.nextStep || 'Jouer le morceau au tempo de travail' });
  } else {
    const e = picks[layout.exercises.length] ?? getExercise('changements-accords')!;
    steps.push({ kind: 'exercice', refId: e.id, label: e.title, minutes: layout.song, focus: 'Pas encore de morceau : ajoute-en un dans Morceaux' });
  }
  return {
    kind: 'seance-du-jour',
    routineId: null,
    title: `Séance du jour · ${minutes} minutes`,
    description: 'Composée pour toi : échauffement, exercices à revoir en priorité, puis ton morceau.',
    steps,
  };
}

export function buildSessionRecord(params: {
  plan: SessionPlan;
  startedAt: Date;
  endedAt: Date;
  doneSec: number[];
  done: boolean[];
  feeling: PracticeSession['feeling'];
  notes: string;
  nextGoal: string;
}): PracticeSession {
  const steps: SessionStep[] = params.plan.steps.map((s, i) => ({
    kind: s.kind,
    refId: s.refId,
    label: s.label,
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
    kind: params.plan.kind,
    routineId: params.plan.routineId,
    focus: params.plan.title,
    steps,
    feeling: params.feeling,
    notes: params.notes,
    nextGoal: params.nextGoal,
  };
}

/** Enregistre la séance, fait avancer la répétition espacée et marque le morceau travaillé. */
export async function saveSession(db: GuitareDb, session: PracticeSession): Promise<void> {
  await db.sessions.add(session);
  for (const step of session.steps) {
    if (!step.done) continue;
    if (step.kind === 'exercice') await recordPractice(db, step.refId, null, null, new Date(session.endedAt));
    if (step.kind === 'morceau') {
      await db.transaction('rw', db.songs, db.settings, async () => {
        const song = await db.songs.get(step.refId);
        if (!song) return;
        if (song.status === 'a-apprendre') await db.songs.update(song.id, { status: 'en-cours', updatedAt: session.endedAt });
        await db.songs.update(song.id, { lastPracticedAt: session.endedAt });
        const settings = (await db.settings.get('settings')) ?? DEFAULT_SETTINGS;
        await db.settings.put({ ...settings, lastSongId: song.id });
      });
    }
  }
}

export async function saveFreeSession(db: GuitareDb, params: { startedAt: Date; durationSec: number; focus: string; feeling: PracticeSession['feeling']; notes: string }): Promise<PracticeSession> {
  const session: PracticeSession = {
    id: newId(),
    startedAt: params.startedAt.toISOString(),
    endedAt: new Date(params.startedAt.getTime() + params.durationSec * 1000).toISOString(),
    durationSec: Math.round(params.durationSec),
    kind: 'libre',
    routineId: null,
    focus: params.focus.trim() || 'Pratique libre',
    steps: [],
    feeling: params.feeling,
    notes: params.notes,
    nextGoal: '',
  };
  await db.sessions.add(session);
  return session;
}
