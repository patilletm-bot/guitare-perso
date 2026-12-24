import { useEffect } from 'react';
import { db } from '../../data/db';
import { markPlayed } from './review';

/** Une minute sur une page de jeu compte comme une pratique du morceau. */
export const PLAYED_AFTER_MS = 60_000;

export function useMarkPlayed(songId: string): void {
  useEffect(() => {
    const t = setTimeout(() => void markPlayed(db, songId), PLAYED_AFTER_MS);
    return () => clearTimeout(t);
  }, [songId]);
}
