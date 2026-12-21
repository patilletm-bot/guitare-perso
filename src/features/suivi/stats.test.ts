import { describe, expect, it } from 'vitest';
import { startOfWeek, summarizeWeek } from './stats';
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
