import { describe, expect, it } from 'vitest';
import { lastDays, lastWeeks, minutesByAxis, startOfWeek, streaks, summarizeWeek, weeksReached } from './stats';
import { sampleTables } from '../../data/fixtures';

const base = sampleTables().sessions[0]!;
const session = (startedAt: Date, durationSec: number) => ({ ...base, id: startedAt.toISOString(), startedAt: startedAt.toISOString(), durationSec });

describe('semaine de pratique', () => {
  it('commence le lundi à minuit, même un dimanche', () => {
    expect(startOfWeek(new Date(2026, 11, 20, 23, 0))).toEqual(new Date(2026, 11, 14));
    expect(startOfWeek(new Date(2026, 11, 21, 0, 5))).toEqual(new Date(2026, 11, 21));
  });

  it('additionne minutes et séances de la semaine en cours seulement', () => {
    const now = new Date(2026, 11, 23, 12);
    const s = [
      session(new Date(2026, 11, 21, 20), 600),
      session(new Date(2026, 11, 22, 20), 930),
      session(new Date(2026, 11, 20, 20), 3600), // dimanche précédent
      session(new Date(2026, 11, 28, 9), 600), // semaine suivante
    ];
    expect(summarizeWeek(s, now)).toEqual({ minutes: 26, sessions: 2 });
  });
});

describe('historique et série', () => {
  const now = new Date(2026, 11, 23, 12); // mercredi
  it('7 derniers jours : minutes par jour, aujourd’hui en dernier', () => {
    const d = lastDays([session(new Date(2026, 11, 23, 8), 600), session(new Date(2026, 11, 23, 19), 300), session(new Date(2026, 11, 17, 20), 1200)], now, 7);
    expect(d.map((x) => x.minutes)).toEqual([20, 0, 0, 0, 0, 0, 15]);
    expect(d[6]!.date).toEqual(new Date(2026, 11, 23));
  });
  it('8 semaines : semaine en cours en dernier, objectif compté', () => {
    const w = lastWeeks([session(new Date(2026, 11, 21, 20), 6000), session(new Date(2026, 10, 3, 20), 600)], now, 8);
    expect(w).toHaveLength(8);
    expect(w[7]).toMatchObject({ minutes: 100 });
    expect(w[0]!.date).toEqual(new Date(2026, 10, 2));
    expect(w[0]!.minutes).toBe(10);
    expect(weeksReached(w, 90)).toBe(1);
  });
  it('série : une journée pas encore jouée ne la casse pas, la meilleure est gardée', () => {
    const s = [20, 21, 22].map((d) => session(new Date(2026, 11, d, 20), 600));
    s.push(...[1, 2, 3, 4].map((d) => session(new Date(2026, 11, d, 20), 600)));
    expect(streaks(s, now)).toEqual({ current: 3, best: 4, daysThisWeek: 2 });
    expect(streaks(s, new Date(2026, 11, 25, 9)).current).toBe(0);
    expect(streaks([], now)).toEqual({ current: 0, best: 0, daysThisWeek: 0 });
  });
  it('axes : catégories d’exercice, morceaux et pratique libre', () => {
    const routine = { ...session(now, 600), steps: [
      { kind: 'exercice' as const, refId: 'a', label: 'a', plannedSec: 300, doneSec: 240, tempo: null, done: true },
      { kind: 'morceau' as const, refId: 's', label: 's', plannedSec: 300, doneSec: 600, tempo: null, done: true },
    ] };
    const libre = { ...session(now, 1800), steps: [] };
    expect(minutesByAxis([routine, libre], (id) => (id === 'a' ? 'Main gauche' : undefined))).toEqual([
      { axis: 'Pratique libre', minutes: 30 },
      { axis: 'Morceaux', minutes: 10 },
      { axis: 'Main gauche', minutes: 4 },
    ]);
  });
});
