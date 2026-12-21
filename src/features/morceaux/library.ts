import type { ChordProgress, Song } from '../../data/types';
import { getChord } from '../../content/chords';
import { simplifyChord } from '../../music/chords';

export interface LibraryFilter {
  query: string;
  status: Song['status'] | 'tous';
  difficulty: number | null;
  key: string | null;
  favoritesOnly: boolean;
  playableOnly: boolean;
  maxTempo: number | null;
  playlistSongIds: string[] | null;
}

export const EMPTY_FILTER: LibraryFilter = {
  query: '', status: 'tous', difficulty: null, key: null, favoritesOnly: false, playableOnly: false, maxTempo: null, playlistSongIds: null,
};

function normalize(s: string): string {
  return s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^\p{L}\p{N} ]+/gu, '').trim();
}

/** Symboles d'accords maîtrisés, d'après la bibliothèque d'accords. */
export function masteredSymbols(progress: readonly ChordProgress[]): Set<string> {
  return new Set(progress.filter((p) => p.mastered).map((p) => getChord(p.chordId)?.symbol).filter((s): s is string => !!s));
}

/** Jouable si chaque accord (ou sa simplification) est maîtrisé. */
export function isPlayable(song: Song, mastered: Set<string>): boolean {
  return song.chords.length > 0 && song.chords.every((c) => mastered.has(c) || (!!simplifyChord(c) && mastered.has(simplifyChord(c)!.to)));
}

export function filterSongs(songs: readonly Song[], f: LibraryFilter, mastered: Set<string>): Song[] {
  const q = normalize(f.query);
  const out = songs.filter((s) => {
    if (q && !normalize(`${s.title} ${s.artist} ${s.tags.join(' ')}`).includes(q)) return false;
    if (f.status !== 'tous' && s.status !== f.status) return false;
    if (f.difficulty !== null && s.difficulty !== f.difficulty) return false;
    if (f.key && s.key !== f.key) return false;
    if (f.favoritesOnly && !s.favorite) return false;
    if (f.playableOnly && !isPlayable(s, mastered)) return false;
    if (f.maxTempo !== null && (s.workTempo ?? s.originalTempo ?? 0) > f.maxTempo) return false;
    if (f.playlistSongIds && !f.playlistSongIds.includes(s.id)) return false;
    return true;
  });
  if (f.playlistSongIds) return out.sort((a, b) => f.playlistSongIds!.indexOf(a.id) - f.playlistSongIds!.indexOf(b.id));
  return out.sort((a, b) => Number(b.favorite) - Number(a.favorite) || b.updatedAt.localeCompare(a.updatedAt));
}

export const STATUS_LABELS: Record<Song['status'], string> = { 'a-apprendre': 'À apprendre', 'en-cours': 'En cours', maitrise: 'Maîtrisé' };
