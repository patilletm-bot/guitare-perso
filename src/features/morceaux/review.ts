import type { GuitareDb } from '../../data/db';
import type { Song } from '../../data/types';

/** Un morceau maîtrisé est proposé à la révision après ce délai sans l'avoir joué. */
export const REVIEW_AFTER_DAYS = 14;
const DAY_MS = 864e5;

export interface SongToReview {
  song: Song;
  days: number;
}

/** Morceaux maîtrisés pas joués depuis longtemps, le plus ancien d'abord. */
export function songsToReview(songs: readonly Song[], now: Date, max = 3): SongToReview[] {
  return songs
    .filter((s) => s.status === 'maitrise')
    // Jamais joué dans l'appli : on part de la dernière modification de la fiche.
    .map((song) => ({ song, days: Math.floor((now.getTime() - new Date(song.lastPracticedAt ?? song.updatedAt).getTime()) / DAY_MS) }))
    .filter((r) => r.days >= REVIEW_AFTER_DAYS)
    .sort((a, b) => b.days - a.days)
    .slice(0, max);
}

/** « depuis 3 semaines », « depuis 2 mois ». */
export function sinceText(days: number): string {
  if (days < 60) return `depuis ${Math.floor(days / 7)} semaines`;
  if (days < 365) return `depuis ${Math.floor(days / 30)} mois`;
  return 'depuis plus d’un an';
}

/** Note la pratique sans toucher à `updatedAt`, qui sert au tri de la bibliothèque. */
export async function markPlayed(db: GuitareDb, songId: string, now = new Date()): Promise<void> {
  await db.songs.update(songId, { lastPracticedAt: now.toISOString() });
}
