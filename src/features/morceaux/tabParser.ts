import type { CleanupChange, SongLine, SongSection, TuningId } from '../../data/types';
import { isChord, parseChord } from '../../music/chords';

/**
 * Analyse d'une tablature collée depuis le web.
 * Règle d'or : le texte brut est toujours conservé, chaque transformation est journalisée
 * avec son avant/après, et peut être annulée. Rien n'est supprimé en silence.
 */

export type ChangeAction =
  | 'tabulations'
  | 'parasite-supprime'
  | 'lignes-vides-fusionnees'
  | 'accords-en-ligne'
  | 'ambigu-paroles'
  | 'metadonnee';

export const ACTION_LABELS: Record<ChangeAction, string> = {
  tabulations: 'Tabulations remplacées par des espaces',
  'parasite-supprime': 'Ligne parasite retirée',
  'lignes-vides-fusionnees': 'Lignes vides en trop retirées',
  'accords-en-ligne': 'Accords [entre crochets] placés au-dessus des paroles',
  'ambigu-paroles': 'Ligne ambiguë lue comme des paroles',
  metadonnee: 'Information reconnue et retirée du texte',
};

/** Ce que l'annulation d'une transformation signifie, pour l'interface. */
export const REVERT_LABELS: Record<ChangeAction, string> = {
  tabulations: 'Garder les tabulations',
  'parasite-supprime': 'Garder cette ligne',
  'lignes-vides-fusionnees': 'Garder les lignes vides',
  'accords-en-ligne': 'Laisser les crochets dans le texte',
  'ambigu-paroles': 'C’est une ligne d’accords',
  metadonnee: 'Garder cette ligne dans le texte',
};

export const changeKey = (c: Pick<CleanupChange, 'line' | 'action'>) => `${c.line}:${c.action}`;

export interface DetectedMeta {
  capo: number | null;
  tuning: TuningId | null;
  key: string | null;
}

export interface ParseResult {
  sections: SongSection[];
  changes: CleanupChange[];
  chords: string[];
  meta: DetectedMeta;
  unknownChordTokens: string[];
}

const PARASITE_PATTERNS: RegExp[] = [
  /https?:\/\//i,
  /www\./i,
  /ultimate[- ]?guitar/i,
  /^\s*(tabbed|transcribed|submitted|arranged|tab|chords)\s+by\b/i,
  /^\s*(author|auteur)\s*:/i,
  /^\s*(difficulty|difficulté|level)\s*:/i,
  /^\s*(rate this|print|imprimer|report bad tab|add to playlist|font|autoscroll|transpose|simplify)\b/i,
  /^\s*(last update|dernière mise à jour|views|vues)\b/i,
  /^\s*x+\s*$/i,
  /^\s*advertisement\s*$/i,
  /^\s*\d+(\.\d+)?\s*(k|m)?\s*(views|vues)\s*$/i,
];

const SECTION_RE = /^\s*\[([^\]]{1,40})\]\s*$|^\s*((?:intro|outro|verse|couplet|chorus|refrain|pre-?chorus|pré-?refrain|bridge|pont|solo|interlude|riff|ending|fin|coda)(?:\s*\d+)?)\s*:?\s*$/i;
// Toutes les cordes, y compris hors accordage standard (C et F en drop C, Eb, D#…).
const TAB_LINE_RE = /^\s*[A-Ga-g][#b♯♭]?\s*[|:]?[-0-9hpbrxstvmoHPBRXSTVMO/\\~|()<>[\]=+.*^\s]*$/;
const NON_CHORD_TOKENS = /^(\||\|\||x\d+|\(x\d+\)|\d+x|N\.?C\.?|-+|\/|\.{1,3}|%|:\|\||\|\|:)$/i;
const CHORDPRO_RE = /\[([^\]\s]{1,12})\]/g;

function detectMeta(line: string): Partial<DetectedMeta> | null {
  const capo = /^\s*capo\s*:?\s*(?:on\s+)?(\d{1,2})|^\s*capo\s*:?\s*(?:sur\s+(?:la\s+)?)?(\d{1,2})|^\s*capo\s*:?\s*(no capo|none|aucun|sans)/i.exec(line);
  // Au-delà de la case 12, ce n'est pas un capodastre plausible : la ligne reste dans le texte.
  if (capo && Number(capo[1] ?? capo[2] ?? 0) > 12) return null;
  if (capo) return { capo: capo[3] ? 0 : Number(capo[1] ?? capo[2]) };
  const tuning = /^\s*(tuning|accordage)\s*:\s*(.+)$/i.exec(line);
  if (tuning) {
    const t = tuning[2]!.toLowerCase();
    if (/drop\s*c(?![#♯])/.test(t)) return { tuning: 'drop-c' };
    if (/drop\s*d/.test(t)) return { tuning: 'drop-d' };
    if (/half|1\/2|demi|eb|e♭|d#/.test(t)) return { tuning: 'demi-ton-bas' };
    if (/standard|e a d g b e/.test(t)) return { tuning: 'standard' };
    return null;
  }
  const key = /^\s*(key|tonalité)\s*:\s*([A-G][#b♯♭]?m?)\s*$/i.exec(line);
  if (key) return { key: key[2]! };
  return null;
}

function tokens(line: string): string[] {
  // Les barres de mesure collées aux accords (« |Am |F| ») sont détachées.
  return line.replace(/:?\|+:?/g, ' $& ').trim().split(/\s+/).filter(Boolean);
}

/** Proportion de mots qui sont des accords (les barres de mesure et répétitions ne comptent pas). */
export function chordRatio(line: string): { ratio: number; chords: number; words: number } {
  const words = tokens(line).filter((t) => !NON_CHORD_TOKENS.test(t));
  const chords = words.filter((t) => isChord(t.replace(/[(),*]/g, '')));
  return { ratio: words.length ? chords.length / words.length : 0, chords: chords.length, words: words.length };
}

function isTabLine(line: string): boolean {
  return TAB_LINE_RE.test(line) && (line.match(/-/g)?.length ?? 0) >= 4;
}

/** Transforme « [A]Twenty [Bm]five » en deux lignes alignées : accords au-dessus, paroles dessous. */
export function splitChordPro(line: string): { chords: string; lyrics: string } {
  let lyrics = '';
  let chords = '';
  let last = 0;
  for (const m of line.matchAll(CHORDPRO_RE)) {
    lyrics += line.slice(last, m.index);
    const col = Math.max(lyrics.length, chords.length ? chords.length + 1 : 0);
    chords = chords.padEnd(col, ' ') + m[1];
    lyrics = lyrics.padEnd(col, ' ');
    last = m.index! + m[0].length;
  }
  lyrics += line.slice(last);
  return { chords, lyrics: lyrics.trimEnd() };
}

function hasChordPro(line: string): boolean {
  const found = [...line.matchAll(CHORDPRO_RE)];
  return found.length > 0 && found.every((m) => isChord(m[1]!)) && line.replace(CHORDPRO_RE, '').trim().length > 0;
}

export interface ParseOptions {
  /** Clés (« ligne:action ») des transformations que l'utilisateur a annulées. */
  reverted?: ReadonlySet<string>;
}

export function parseTab(raw: string, options: ParseOptions = {}): ParseResult {
  const reverted = options.reverted ?? new Set<string>();
  const isOn = (line: number, action: ChangeAction) => !reverted.has(`${line}:${action}`);
  const changes: CleanupChange[] = [];
  const log = (line: number, action: ChangeAction, before: string, after: string) =>
    changes.push({ line, action, before, after, reverted: !isOn(line, action) });

  const meta: DetectedMeta = { capo: null, tuning: null, key: null };
  const sections: SongSection[] = [];
  let current: SongSection = { name: '', lines: [] };
  const chordsFound: string[] = [];
  const unknown = new Set<string>();
  let blankRun = 0;

  const pushLine = (l: SongLine) => current.lines.push(l);
  const noteChords = (line: string) => {
    for (const t of tokens(line)) {
      const clean = t.replace(/[(),*]/g, '');
      if (NON_CHORD_TOKENS.test(t)) continue;
      if (isChord(clean)) {
        if (!chordsFound.includes(clean)) chordsFound.push(clean);
      } else unknown.add(t);
    }
  };

  const rawLines = raw.replace(/\r\n?/g, '\n').split('\n');
  rawLines.forEach((original, i) => {
    const n = i + 1;
    let line = original.replace(/\s+$/, '');

    if (line.includes('\t')) {
      const replaced = line.replace(/\t/g, '    ');
      log(n, 'tabulations', line, replaced);
      if (isOn(n, 'tabulations')) line = replaced;
    }

    if (!line.trim()) {
      blankRun++;
      if (blankRun > 1 || current.lines.length === 0) {
        log(n, 'lignes-vides-fusionnees', '', '');
        if (isOn(n, 'lignes-vides-fusionnees')) return;
      }
      pushLine({ kind: 'empty' });
      return;
    }
    blankRun = 0;

    const m = detectMeta(line);
    if (m) {
      log(n, 'metadonnee', line, '');
      if (meta.capo === null && m.capo !== undefined) meta.capo = m.capo;
      if (meta.tuning === null && m.tuning !== undefined) meta.tuning = m.tuning;
      if (meta.key === null && m.key !== undefined) meta.key = m.key;
      if (isOn(n, 'metadonnee')) return;
    }

    if (PARASITE_PATTERNS.some((re) => re.test(line))) {
      log(n, 'parasite-supprime', line, '');
      if (isOn(n, 'parasite-supprime')) return;
    }

    const section = SECTION_RE.exec(line);
    if (section && !isChord((section[1] ?? '').trim()) && !chordRatio(line).chords) {
      if (current.lines.length || current.name) sections.push(current);
      current = { name: (section[1] ?? section[2] ?? '').trim(), lines: [] };
      return;
    }

    if (isTabLine(line)) {
      pushLine({ kind: 'tab', text: line });
      return;
    }

    if (hasChordPro(line)) {
      const { chords, lyrics } = splitChordPro(line);
      log(n, 'accords-en-ligne', line, `${chords}\n${lyrics}`);
      if (isOn(n, 'accords-en-ligne')) {
        pushLine({ kind: 'chords', text: chords });
        noteChords(chords);
        pushLine({ kind: 'lyrics', text: lyrics });
        return;
      }
    }

    const { ratio, chords, words } = chordRatio(line);
    if (chords > 0 && ratio === 1) {
      pushLine({ kind: 'chords', text: line });
      noteChords(line);
      return;
    }
    if (chords > 0 && ratio >= 0.5 && words <= 8) {
      log(n, 'ambigu-paroles', line, line);
      if (!isOn(n, 'ambigu-paroles')) {
        pushLine({ kind: 'chords', text: line });
        noteChords(line);
        return;
      }
    }
    pushLine({ kind: 'lyrics', text: line });
  });

  // Retire les lignes vides finales de chaque section (sans perte : elles ne portent rien).
  if (current.lines.length || current.name) sections.push(current);
  for (const s of sections) while (s.lines.at(-1)?.kind === 'empty') s.lines.pop();

  return {
    sections: sections.filter((s) => s.lines.length || s.name),
    changes,
    chords: chordsFound,
    meta,
    unknownChordTokens: [...unknown].filter((t) => /^[A-G]/.test(t)),
  };
}

export function revertedKeys(changes: readonly CleanupChange[]): Set<string> {
  return new Set(changes.filter((c) => c.reverted).map(changeKey));
}

/** Tous les accords d'un ensemble de sections, dans l'ordre d'apparition. */
export function sectionChords(sections: readonly SongSection[]): string[] {
  const out: string[] = [];
  for (const s of sections) for (const l of s.lines) {
    if (l.kind !== 'chords') continue;
    for (const t of tokens(l.text)) {
      const c = t.replace(/[(),*]/g, '');
      if (isChord(c) && !out.includes(c)) out.push(c);
    }
  }
  return out;
}

export function rootOf(symbol: string): string | null {
  return parseChord(symbol)?.rootName ?? null;
}
