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
  const end = start + 7 * 24 * 3600 * 1000;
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
