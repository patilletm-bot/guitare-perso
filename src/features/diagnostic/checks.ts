import type { GuitareDb } from '../../data/db';
import type { CheckRecord, ChordProgress } from '../../data/types';
import { newId } from '../../data/ids';
import type { StringOutcome } from './diagnose';

/** Enregistre une vérification au micro dans l'historique (et la date de dernière vérification de l'accord). */
export async function saveCheck(
  db: GuitareDb,
  params: { kind: CheckRecord['kind']; target: string; outcomes: (StringOutcome & { confidence: number })[]; causeId: string | null; at?: Date },
): Promise<CheckRecord> {
  const at = (params.at ?? new Date()).toISOString();
  const record: CheckRecord = {
    id: newId(),
    at,
    kind: params.kind,
    target: params.target,
    perString: params.outcomes.map((o) => ({
      string: 6 - o.index,
      result: o.result,
      cents: o.cents === null ? null : Math.round(o.cents),
      confidence: Math.round(o.confidence * 100) / 100,
    })),
    causeId: params.causeId,
  };
  await db.transaction('rw', db.checks, db.chordProgress, async () => {
    await db.checks.add(record);
    if (params.kind === 'accord') {
      const p: ChordProgress = (await db.chordProgress.get(params.target)) ?? { chordId: params.target, favorite: false, mastered: false, lastCheckedAt: null };
      await db.chordProgress.put({ ...p, lastCheckedAt: at });
    }
  });
  return record;
}

export const RESULT_LABELS: Record<CheckRecord['perString'][number]['result'], string> = {
  juste: 'Juste',
  fausse: 'Fausse',
  etouffee: 'Étouffée',
  manquante: 'Non entendue',
  incertaine: 'Incertaine',
};
