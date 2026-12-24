import { chordForSymbol } from '../../content/chords';
import type { Song } from '../../data/types';
import { parseChord, simplifyChord } from '../../music/chords';

export interface Missing {
  song: Song;
  /** Accord manquant, tel qu'il est écrit dans la fiche. */
  missing: string;
}

export interface Unlock {
  symbol: string;
  /** Fiche d'accord de la bibliothèque, si elle existe. */
  chordId: string | null;
  songs: Song[];
}

export interface Readiness {
  /** Tous les accords sont maîtrisés (ou leur version simplifiée). */
  ready: Song[];
  /** Il ne manque qu'un accord. */
  oneAway: Missing[];
  /** Accords à apprendre, classés par nombre de morceaux qu'ils débloquent. */
  unlocks: Unlock[];
}

const DROP = new Set<Song['tuning']>(['drop-c', 'drop-d']);

/**
 * Accords d'un morceau qui ne sont pas encore maîtrisés. Un accord compte comme connu si sa
 * version simplifiée l'est. En drop C / drop D, un power chord se joue d'un doigt à plat :
 * il compte comme connu dès qu'un power chord est maîtrisé.
 */
export function missingChords(song: Song, mastered: ReadonlySet<string>): string[] {
  const knowsPower = [...mastered].some((s) => parseChord(s)?.quality === '5');
  return [...new Set(song.chords)].filter((c) => {
    if (mastered.has(c)) return false;
    const easier = simplifyChord(c)?.to;
    if (easier && mastered.has(easier)) return false;
    const p = parseChord(c);
    if (DROP.has(song.tuning) && knowsPower && p?.quality === '5' && p.bass === null) return false;
    return true;
  });
}

const byEase = (a: Song, b: Song) => a.difficulty - b.difficulty || a.title.localeCompare(b.title, 'fr');

/** Morceaux prêts à jouer avec les accords maîtrisés, et ceux à un accord près. Les morceaux déjà maîtrisés sont laissés de côté. */
export function readiness(songs: readonly Song[], mastered: ReadonlySet<string>): Readiness {
  const ready: Song[] = [];
  const oneAway: Missing[] = [];
  if (mastered.size === 0) return { ready, oneAway, unlocks: [] };
  for (const song of songs) {
    if (song.status === 'maitrise' || song.chords.length === 0) continue;
    const miss = missingChords(song, mastered);
    if (miss.length === 0) ready.push(song);
    else if (miss.length === 1) oneAway.push({ song, missing: miss[0]! });
  }
  ready.sort(byEase);
  oneAway.sort((a, b) => byEase(a.song, b.song));
  const groups = new Map<string, Song[]>();
  for (const m of oneAway) groups.set(m.missing, [...(groups.get(m.missing) ?? []), m.song]);
  const unlocks = [...groups].map(([symbol, list]) => ({ symbol, chordId: chordForSymbol(symbol)?.id ?? null, songs: list }))
    .sort((a, b) => b.songs.length - a.songs.length || a.symbol.localeCompare(b.symbol));
  return { ready, oneAway, unlocks };
}

/** Accords à proposer pour « Mes accords » : ceux des morceaux, qui ont une fiche dans la bibliothèque, du plus courant au plus rare. */
export function libraryChords(songs: readonly Song[]): { symbol: string; chordId: string; count: number }[] {
  const count = new Map<string, number>();
  for (const s of songs) for (const c of new Set(s.chords)) count.set(c, (count.get(c) ?? 0) + 1);
  return [...count]
    .map(([symbol, n]) => ({ symbol, chordId: chordForSymbol(symbol)?.id ?? '', count: n }))
    .filter((c) => c.chordId)
    .sort((a, b) => b.count - a.count || a.symbol.localeCompare(b.symbol));
}
