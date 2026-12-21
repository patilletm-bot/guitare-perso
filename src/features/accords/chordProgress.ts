import type { GuitareDb } from '../../data/db';
import type { ChordProgress } from '../../data/types';

export async function toggleChordFlag(db: GuitareDb, chordId: string, flag: 'favorite' | 'mastered'): Promise<void> {
  await db.transaction('rw', db.chordProgress, async () => {
    const p: ChordProgress = (await db.chordProgress.get(chordId)) ?? { chordId, favorite: false, mastered: false, lastCheckedAt: null };
    await db.chordProgress.put({ ...p, [flag]: !p[flag] });
  });
}
