import { expect, it } from 'vitest';
import { sampleTables } from '../../data/fixtures';
import type { Song } from '../../data/types';
import { sinceText, songsToReview } from './review';

const now = new Date('2026-12-24T12:00:00.000Z');
const ago = (d: number) => new Date(now.getTime() - d * 864e5).toISOString();
const song = (id: string, days: number | null, extra: Partial<Song> = {}): Song => ({ ...sampleTables().songs[0]!, id, status: 'maitrise', lastPracticedAt: days === null ? null : ago(days), updatedAt: ago(0), ...extra });

it('propose les morceaux maîtrisés pas joués depuis 14 jours, le plus ancien d’abord', () => {
  const out = songsToReview([song('a', 14), song('b', 13), song('c', 40), song('d', 90, { status: 'en-cours' }), song('e', 20), song('f', 15)], now);
  expect(out.map((r) => r.song.id)).toEqual(['c', 'e', 'f']);
});

it('sans pratique connue, part de la dernière modification de la fiche', () => {
  expect(songsToReview([song('a', null, { updatedAt: ago(30) }), song('b', null)], now).map((r) => r.song.id)).toEqual(['a']);
});

it('durée en clair', () => expect([14, 59, 60, 400].map(sinceText)).toEqual(['depuis 2 semaines', 'depuis 8 semaines', 'depuis 2 mois', 'depuis plus d’un an']));
