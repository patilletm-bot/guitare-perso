import { chordForSymbol, getChord, type ChordShape } from '../../content/chords';
import type { Song, SongSection, TuningId } from '../../data/types';
import { parseChord } from '../../music/chords';
import { noteName } from '../../music/notes';
import { getTuning } from '../../music/tunings';

export interface SongChord {
  symbol: string;
  shape?: ChordShape;
  /** Conseil propre à l'accordage du morceau. */
  note?: string;
  /** Forme plus facile proposée par la bibliothèque. */
  simpler?: ChordShape;
  /** true si le schéma vient de la bibliothèque (lien vers la fiche d'accord possible). */
  fromLibrary: boolean;
}

const DROP_LOW: Partial<Record<TuningId, number>> = { 'drop-c': 0, 'drop-d': 2 };

/**
 * Forme d'un accord pour l'accordage du morceau. En drop C / drop D, un power chord se joue
 * avec un seul doigt à plat sur les trois cordes graves : on calcule cette forme plutôt que
 * d'afficher la forme standard, qui sonnerait faux.
 */
export function songChord(symbol: string, tuning: TuningId): SongChord {
  const low = DROP_LOW[tuning];
  const parsed = parseChord(symbol);
  if (low !== undefined && parsed && parsed.quality === '5' && parsed.bass === null) {
    const fret = (parsed.root - low + 12) % 12;
    const label = `Power chord de ${noteName(parsed.root, symbol.includes('b'))} (${tuning === 'drop-c' ? 'drop C' : 'drop D'}, un doigt)`;
    const shape: ChordShape = {
      id: `${symbol}-${tuning}`,
      symbol,
      label,
      category: 'power',
      frets: [fret, fret, fret, -1, -1, -1],
      fingers: fret === 0 ? [0, 0, 0, 0, 0, 0] : [1, 1, 1, 0, 0, 0],
      ...(fret > 0 ? { barre: { fret, fromString: 0, toString: 2 } } : {}),
      difficulty: 1,
      tip: fret === 0 ? 'Les trois cordes graves à vide.' : `Index à plat case ${fret} sur les trois cordes graves.`,
    };
    return {
      symbol,
      shape,
      fromLibrary: false,
      note: fret === 0 ? 'Cordes 6, 5 et 4 à vide.' : `Un doigt à plat case ${fret}, cordes 6, 5 et 4. Ne joue pas les trois cordes aiguës.`,
    };
  }
  const shape = chordForSymbol(symbol);
  const simpler = shape?.simplerId ? getChord(shape.simplerId) : undefined;
  let note: string | undefined;
  if (shape && low !== undefined && shape.frets[0] >= 0) note = 'En drop, la 6e corde est plus grave : ne la joue pas avec cette forme.';
  return { symbol, shape, simpler, note, fromLibrary: Boolean(shape) };
}

/** Accords dans l'ordre de jeu, section par section, lus sur les lignes d'accords. */
export function chordSequence(section: SongSection, known: readonly string[]): string[] {
  return section.lines
    .filter((l) => l.kind === 'chords')
    .flatMap((l) => l.text.split(/[\s|]+/).filter((t) => known.includes(t)));
}

export interface Change {
  a: string;
  b: string;
  count: number;
  /** Cordes dont la case change entre les deux formes. */
  moves: number;
  score: number;
}

function moves(x?: ChordShape, y?: ChordShape): number {
  if (!x || !y) return 3;
  return x.frets.reduce((n, f, i) => n + (f !== y.frets[i] ? 1 : 0), 0);
}

/** Changements d'accords les plus exigeants (fréquents et avec beaucoup de doigts à déplacer). */
export function hardestChanges(song: Pick<Song, 'chords' | 'tuning'>, sections: SongSection[], limit = 3): Change[] {
  const pairs = new Map<string, Change>();
  for (const s of sections) {
    const seq = chordSequence(s, song.chords);
    for (let i = 1; i < seq.length; i++) {
      const [a, b] = [seq[i - 1]!, seq[i]!];
      if (a === b) continue;
      const key = [a, b].sort().join('→');
      const prev = pairs.get(key);
      if (prev) { prev.count += 1; continue; }
      const sa = songChord(a, song.tuning).shape;
      const sb = songChord(b, song.tuning).shape;
      const m = moves(sa, sb);
      const hard = (sa?.barre ? 2 : 0) + (sb?.barre ? 2 : 0) + (sa?.difficulty ?? 2) + (sb?.difficulty ?? 2);
      pairs.set(key, { a, b, count: 1, moves: m, score: m + hard });
    }
  }
  return [...pairs.values()].sort((x, y) => y.score - x.score || y.count - x.count).slice(0, limit);
}

/** Paliers de tempo du tempo de travail au tempo original (au plus 5 paliers). */
export function tempoLadder(work: number | null, original: number | null): number[] {
  if (!work) return [];
  if (!original || original <= work) return [work];
  const steps = Math.min(4, Math.max(1, Math.ceil((original - work) / 10)));
  return Array.from({ length: steps + 1 }, (_, i) => Math.round(work + ((original - work) * i) / steps));
}

export interface GuideStep {
  title: string;
  lines: string[];
}

/** Guide d'apprentissage pas à pas, calculé à partir de la fiche et des accords que tu maîtrises. */
export function learningGuide(song: Song, sections: SongSection[], mastered: ReadonlySet<string>): GuideStep[] {
  const steps: GuideStep[] = [];
  const prep = [`Accordage : ${getTuning(song.tuning).label}. Vérifie chaque corde avec l’accordeur (Outils).`];
  if (song.capo) prep.push(`Capodastre en case ${song.capo}, juste derrière la frette : les accords de la fiche sont les formes à jouer.`);
  steps.push({ title: 'Préparer la guitare', lines: prep });

  const chords = song.chords.map((c) => songChord(c, song.tuning));
  const toLearn = chords.filter((c) => !c.shape || !mastered.has(c.shape.id));
  const chordLines = [
    toLearn.length === 0
      ? `Tu maîtrises déjà les ${chords.length} accords du morceau.`
      : `${chords.length} accord${chords.length > 1 ? 's' : ''} ; à travailler : ${toLearn.map((c) => c.symbol).join(', ')}. Pose chaque forme, gratte corde par corde et corrige celles qui frisent.`,
  ];
  for (const c of chords) {
    if (c.simpler) chordLines.push(`${c.symbol} est un barré : en attendant, remplace-le par ${c.simpler.symbol} (option « Accords simplifiés » en mode Pratiquer).`);
  }
  if (chords.some((c) => c.shape?.category === 'power'))
    chordLines.push('Power chords : seules 2 ou 3 cordes sonnent. Pose la pulpe de l’index contre les cordes aiguës pour les étouffer.');
  // Tablature seule (riff, partition importée) : pas d'accord à apprendre.
  if (chords.length) steps.push({ title: 'Apprendre les accords', lines: chordLines });

  const changes = hardestChanges(song, sections);
  if (changes.length)
    steps.push({
      title: 'Travailler les changements difficiles',
      lines: [
        ...changes.map((c) => `${c.a} ↔ ${c.b} : ${c.count} fois dans la grille, ${c.moves} corde${c.moves > 1 ? 's' : ''} à déplacer.`),
        'Pour chaque paire : une minute d’aller-retour, un changement par temps à 60 BPM, sans regarder la main gauche. Garde en place les doigts communs aux deux accords.',
      ],
    });

  steps.push({
    title: 'Poser le rythme',
    lines: [
      chords.length
        ? 'D’abord une attaque vers le bas par temps, avec le métronome, en changeant d’accord pile sur le temps.'
        : 'D’abord le passage note par note, lentement, avec le métronome.',
      sections.some((s) => /rythme/i.test(s.name))
        ? 'Puis applique le rythme décrit dans la partie « Rythme et son » de la fiche.'
        : 'Puis ajoute les allers-retours du rythme du morceau en écoutant le disque.',
    ],
  });

  const parts = sections.filter((s) => chordSequence(s, song.chords).length > 0);
  if (parts.length)
    steps.push({
      title: 'Apprendre partie par partie',
      lines: [
        `Ordre conseillé : ${parts.map((s) => s.name || 'début').join(', ')}.`,
        'En mode Pratiquer, choisis une boucle A-B sur une seule partie et joue-la jusqu’à 3 passages sans faute avant de passer à la suivante.',
      ],
    });

  const ladder = tempoLadder(song.workTempo, song.originalTempo);
  if (ladder.length)
    steps.push({
      title: 'Monter le tempo',
      lines: [
        ladder.length > 1
          ? `Paliers : ${ladder.join(' → ')} BPM. Passe au palier suivant après 3 passages propres.`
          : `Commence à ${ladder[0]} BPM, puis ajoute 5 BPM après 3 passages propres.`,
        'L’option « Tempo progressif » du mode Pratiquer monte le tempo à chaque tour de boucle.',
      ],
    });

  if (song.nextStep) steps.push({ title: 'Objectif de la séance', lines: [song.nextStep] });
  return steps;
}
