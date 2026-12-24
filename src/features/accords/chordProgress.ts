import { getChord } from '../../content/chords';
import type { GuitareDb } from '../../data/db';
import type { ChordProgress } from '../../data/types';

export async function toggleChordFlag(db: GuitareDb, chordId: string, flag: 'favorite' | 'mastered'): Promise<void> {
  await db.transaction('rw', db.chordProgress, async () => {
    const p: ChordProgress = (await db.chordProgress.get(chordId)) ?? { chordId, favorite: false, mastered: false, lastCheckedAt: null };
    await db.chordProgress.put({ ...p, [flag]: !p[flag] });
  });
}

/**
 * Coche ou décoche un accord par son nom. Plusieurs formes portent le même nom (F et F petit barré) :
 * cocher marque la forme proposée, décocher les retire toutes.
 */
export async function setSymbolMastered(db: GuitareDb, symbol: string, chordId: string, mastered: boolean): Promise<void> {
  await db.transaction('rw', db.chordProgress, async () => {
    if (mastered) {
      const p: ChordProgress = (await db.chordProgress.get(chordId)) ?? { chordId, favorite: false, mastered: false, lastCheckedAt: null };
      await db.chordProgress.put({ ...p, mastered: true });
      return;
    }
    await db.chordProgress.filter((p) => getChord(p.chordId)?.symbol === symbol).modify({ mastered: false });
  });
}
