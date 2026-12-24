import type { PracticeSession } from '../../data/types';

/** Début de semaine (lundi 00:00, heure locale). */
export function startOfWeek(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = (d.getDay() + 6) % 7; // lundi = 0
  d.setDate(d.getDate() - day);
  return d;
}

export interface WeekSummary {
  minutes: number;
  sessions: number;
}

export function summarizeWeek(sessions: readonly PracticeSession[], now = new Date()): WeekSummary {
  const start = startOfWeek(now).getTime();
  const end = addDays(new Date(start), 7).getTime();
  let seconds = 0;
  let count = 0;
  for (const s of sessions) {
    const t = new Date(s.startedAt).getTime();
    if (t >= start && t < end) {
      seconds += s.durationSec;
      count += 1;
    }
  }
  return { minutes: Math.round(seconds / 60), sessions: count };
}

const DAY_MS = 24 * 3600 * 1000;

/** Clé de jour local AAAA-MM-JJ (le jour de pratique est celui du début de séance). */
export function dayKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function addDays(date: Date, n: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
}

function minutesByDay(sessions: readonly PracticeSession[]): Map<string, number> {
  const out = new Map<string, number>();
  for (const s of sessions) {
    const k = dayKey(new Date(s.startedAt));
    out.set(k, (out.get(k) ?? 0) + s.durationSec / 60);
  }
  return out;
}

export interface DayBar {
  date: Date;
  minutes: number;
}

/** Minutes par jour sur les `days` derniers jours, aujourd'hui compris (du plus ancien au plus récent). */
export function lastDays(sessions: readonly PracticeSession[], now: Date, days = 7): DayBar[] {
  const byDay = minutesByDay(sessions);
  return Array.from({ length: days }, (_, i) => {
    const date = addDays(now, i - days + 1);
    return { date, minutes: Math.round(byDay.get(dayKey(date)) ?? 0) };
  });
}

/** Minutes par semaine (lundi à dimanche) sur les `weeks` dernières semaines, semaine en cours comprise. */
export function lastWeeks(sessions: readonly PracticeSession[], now: Date, weeks = 8): DayBar[] {
  const current = startOfWeek(now);
  return Array.from({ length: weeks }, (_, i) => {
    const date = addDays(current, (i - weeks + 1) * 7);
    return { date, minutes: summarizeWeek(sessions, date).minutes };
  });
}

export interface Streak {
  /** Jours consécutifs avec pratique, se terminant aujourd'hui ou hier (une journée pas encore jouée ne casse rien). */
  current: number;
  best: number;
  /** Jours distincts pratiqués dans la semaine en cours. */
  daysThisWeek: number;
}

export function streaks(sessions: readonly PracticeSession[], now: Date): Streak {
  const days = new Set(sessions.filter((s) => s.durationSec > 0).map((s) => dayKey(new Date(s.startedAt))));
  let current = 0;
  let cursor = days.has(dayKey(now)) ? now : addDays(now, -1);
  while (days.has(dayKey(cursor))) {
    current++;
    cursor = addDays(cursor, -1);
  }
  const sorted = [...days].sort();
  let best = 0;
  let run = 0;
  let prev: number | null = null;
  for (const k of sorted) {
    const [y, m, d] = k.split('-').map(Number) as [number, number, number];
    const t = new Date(y, m - 1, d).getTime();
    run = prev !== null && Math.round((t - prev) / DAY_MS) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = t;
  }
  const weekStart = startOfWeek(now);
  let daysThisWeek = 0;
  for (let i = 0; i < 7; i++) if (days.has(dayKey(addDays(weekStart, i)))) daysThisWeek++;
  return { current, best, daysThisWeek };
}

/** Nombre de semaines où l'objectif de minutes a été atteint, parmi les barres données. */
export function weeksReached(weeks: readonly DayBar[], goalMinutes: number): number {
  return weeks.filter((w) => goalMinutes > 0 && w.minutes >= goalMinutes).length;
}

/**
 * Minutes par axe de travail. Les étapes d'exercice sont rangées par catégorie d'exercice,
 * les morceaux ensemble, et une séance libre sans étape compte dans « Pratique libre ».
 */
export function minutesByAxis(sessions: readonly PracticeSession[], categoryOf: (exerciseId: string) => string | undefined): { axis: string; minutes: number }[] {
  const out = new Map<string, number>();
  const add = (axis: string, sec: number) => out.set(axis, (out.get(axis) ?? 0) + sec);
  for (const s of sessions) {
    if (!s.steps.length) {
      add('Pratique libre', s.durationSec);
      continue;
    }
    for (const step of s.steps) {
      if (step.kind === 'morceau') add('Morceaux', step.doneSec);
      else if (step.kind === 'lecon') add('Leçons', step.doneSec);
      else add(categoryOf(step.refId) ?? 'Autres', step.doneSec);
    }
  }
  return [...out.entries()]
    .map(([axis, sec]) => ({ axis, minutes: Math.round(sec / 60) }))
    .filter((a) => a.minutes > 0)
    .sort((a, b) => b.minutes - a.minutes);
}
