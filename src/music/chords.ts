import { mod12, noteName, parseNote, prefersFlats, type PitchClass } from './notes';

/** Qualités d'accord reconnues et leurs intervalles (demi-tons depuis la fondamentale). */
export const QUALITIES: Record<string, { intervals: number[]; label: string }> = {
  '': { intervals: [0, 4, 7], label: 'majeur' },
  m: { intervals: [0, 3, 7], label: 'mineur' },
  '7': { intervals: [0, 4, 7, 10], label: 'septième' },
  m7: { intervals: [0, 3, 7, 10], label: 'mineur septième' },
  maj7: { intervals: [0, 4, 7, 11], label: 'majeur septième' },
  sus2: { intervals: [0, 2, 7], label: 'suspendu 2' },
  sus4: { intervals: [0, 5, 7], label: 'suspendu 4' },
  '5': { intervals: [0, 7], label: 'power chord' },
  add9: { intervals: [0, 2, 4, 7], label: 'add9' },
  dim: { intervals: [0, 3, 6], label: 'diminué' },
  aug: { intervals: [0, 4, 8], label: 'augmenté' },
  '6': { intervals: [0, 4, 7, 9], label: 'sixte' },
  m6: { intervals: [0, 3, 7, 9], label: 'mineur sixte' },
  '9': { intervals: [0, 4, 7, 10, 2], label: 'neuvième' },
  m9: { intervals: [0, 3, 7, 10, 2], label: 'mineur neuvième' },
  '7sus4': { intervals: [0, 5, 7, 10], label: 'septième suspendu 4' },
  m7b5: { intervals: [0, 3, 6, 10], label: 'demi-diminué' },
  dim7: { intervals: [0, 3, 6, 9], label: 'diminué septième' },
};

const QUALITY_ALIASES: Record<string, string> = {
  min: 'm', mi: 'm', '-': 'm', M: '', maj: '', Maj7: 'maj7', M7: 'maj7', 'Δ': 'maj7', 'Δ7': 'maj7',
  min7: 'm7', '-7': 'm7', sus: 'sus4', '°': 'dim', o: 'dim', '+': 'aug', ø: 'm7b5', 'ø7': 'm7b5', 'm7(b5)': 'm7b5', dim7: 'dim7', o7: 'dim7', '°7': 'dim7',
};

export interface ParsedChord {
  root: PitchClass;
  rootName: string;
  quality: string;
  bass: PitchClass | null;
  bassName: string | null;
}

const CHORD_RE = /^([A-G](?:#|b|♯|♭)?)([^/\s]*)(?:\/([A-G](?:#|b|♯|♭)?))?$/;

/** Lit un nom d'accord (« Bm7 », « F#m », « D/F# », « A5 »). Renvoie null si ce n'est pas un accord connu. */
export function parseChord(symbol: string): ParsedChord | null {
  const m = CHORD_RE.exec(symbol.trim());
  if (!m) return null;
  const root = parseNote(m[1]!);
  if (root === null) return null;
  let quality = m[2] ?? '';
  if (!(quality in QUALITIES)) quality = QUALITY_ALIASES[quality] ?? quality;
  if (!(quality in QUALITIES)) return null;
  const bass = m[3] ? parseNote(m[3]) : null;
  if (m[3] && bass === null) return null;
  return { root, rootName: m[1]!.replace('♯', '#').replace('♭', 'b'), quality, bass, bassName: m[3] ?? null };
}

export function isChord(symbol: string): boolean {
  return parseChord(symbol) !== null;
}

export function chordTones(chord: ParsedChord): PitchClass[] {
  const tones = QUALITIES[chord.quality]!.intervals.map((i) => mod12(chord.root + i));
  if (chord.bass !== null && !tones.includes(chord.bass)) tones.push(chord.bass);
  return tones;
}

export function formatChord(root: PitchClass, quality: string, bass: PitchClass | null, preferFlats: boolean): string {
  return `${noteName(root, preferFlats)}${quality}${bass === null ? '' : `/${noteName(bass, preferFlats)}`}`;
}

/** Transpose un accord de n demi-tons. L'orthographe suit la nouvelle fondamentale (Bb plutôt que A#). */
export function transposeChord(symbol: string, semitones: number, preferFlats?: boolean): string {
  const c = parseChord(symbol);
  if (!c) return symbol;
  const root = mod12(c.root + semitones);
  const minor = c.quality.startsWith('m') && !c.quality.startsWith('maj');
  const flats = preferFlats ?? prefersFlats(root, minor);
  const bass = c.bass === null ? null : mod12(c.bass + semitones);
  return formatChord(root, c.quality, bass, flats);
}

/** Accords réalisables en position ouverte, sans barré : base des suggestions de capodastre. */
export const OPEN_FRIENDLY = new Set([
  'C', 'D', 'E', 'G', 'A', 'Am', 'Dm', 'Em', 'A7', 'B7', 'C7', 'D7', 'E7', 'G7', 'Am7', 'Em7', 'Dm7', 'Bm7',
  'Cmaj7', 'Dmaj7', 'Fmaj7', 'Amaj7', 'Asus2', 'Asus4', 'Dsus2', 'Dsus4', 'Esus4', 'Cadd9',
  'E5', 'A5', 'D5', 'G5',
]);

export interface CapoSuggestion {
  capo: number;
  shapes: string[];
  openCount: number;
}

/**
 * Pour une liste d'accords réels, propose les positions de capodastre qui permettent de jouer
 * le plus d'accords en formes ouvertes. Les formes jouées = accords réels transposés de -capo.
 */
export function suggestCapo(chords: string[], maxCapo = 7): CapoSuggestion[] {
  const unique = [...new Set(chords.filter(isChord))];
  const results: CapoSuggestion[] = [];
  for (let capo = 0; capo <= maxCapo; capo++) {
    const shapes = unique.map((c) => transposeChord(c, -capo, false));
    const openCount = shapes.filter((s) => OPEN_FRIENDLY.has(s)).length;
    results.push({ capo, shapes, openCount });
  }
  return results.sort((a, b) => b.openCount - a.openCount || a.capo - b.capo);
}

/**
 * Simplifications débutant : accord difficile → variante plus facile qui garde la fonction.
 * Toujours présentées comme des simplifications, jamais substituées en silence.
 */
const SIMPLIFY_BY_QUALITY: Record<string, (root: PitchClass) => { quality: string; why: string } | null> = {
  // Seulement là où le m7 se joue sans barré : F♯m7, Si m7 et C♯m7 (Gm7 ou Cm7 ne seraient pas plus faciles).
  m: (root) => ([1, 6, 11].includes(root) ? { quality: 'm7', why: 'Le mineur septième évite le barré et garde la couleur mineure.' } : null),
  '': (root) =>
    root === 5 ? { quality: 'maj7', why: 'Fmaj7 évite le barré complet et garde la couleur majeure.' }
    : root === 11 ? { quality: '7', why: 'B7 se joue en position ouverte, sans barré.' }
    : null,
  '9': () => ({ quality: '7', why: 'Le septième garde la fonction de dominante avec moins de doigts.' }),
  m9: () => ({ quality: 'm7', why: 'Le mineur septième garde la couleur avec moins de doigts.' }),
  '7sus4': () => ({ quality: '7', why: 'Une forme plus courante, même fonction.' }),
  add9: () => ({ quality: '', why: 'L’accord de base sans la neuvième.' }),
};

export interface Simplification {
  from: string;
  to: string;
  why: string;
}

/** Accords qui se jouent déjà sans difficulté en position ouverte : on ne les simplifie pas. */
const ALREADY_EASY = new Set(['Am', 'Em', 'Dm', 'C', 'D', 'E', 'G', 'A']);

export function simplifyChord(symbol: string): Simplification | null {
  if (ALREADY_EASY.has(symbol)) return null;
  const c = parseChord(symbol);
  if (!c) return null;
  if (c.bass !== null) {
    return { from: symbol, to: formatChord(c.root, c.quality, null, symbol.includes('b')), why: 'La basse séparée est facultative au début.' };
  }
  const rule = SIMPLIFY_BY_QUALITY[c.quality]?.(c.root);
  if (!rule) return null;
  const to = formatChord(c.root, rule.quality, null, symbol.slice(1, 2) === 'b');
  return { from: symbol, to, why: rule.why };
}
