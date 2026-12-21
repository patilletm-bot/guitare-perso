import type { StringResult } from '../../data/types';
import { midiName } from '../../music/notes';

/** Forme jouée : cases par corde (index 0 = 6e corde, -1 = ne pas jouer), doigts, barré éventuel. */
export interface CheckedShape {
  frets: readonly number[];
  fingers: readonly number[];
  barre?: { fret: number; fromString: number; toString: number };
}

export interface StringOutcome {
  /** Index 0 à 5 (0 = 6e corde, Mi grave). */
  index: number;
  result: StringResult;
  cents: number | null;
  heardMidi: number | null;
}

export interface MiniExercise {
  title: string;
  steps: string[];
}

export interface Diagnosis {
  id: string;
  /** Numéros de cordes concernés (6 = Mi grave). */
  strings: number[];
  title: string;
  cause: string;
  fix: string;
  mini: MiniExercise;
  /** Lien vers un outil ou une auto-vérification utile. */
  link?: { to: string; label: string };
}

const FINGER_NAMES = ['', 'l’index', 'le majeur', 'l’annulaire', 'l’auriculaire'];
const num = (i: number) => 6 - i;
const list = (xs: number[]) => (xs.length === 1 ? `corde ${xs[0]}` : `cordes ${xs.slice(0, -1).join(', ')} et ${xs.at(-1)}`);

/** Écart commun à toutes les cordes mesurées : la guitare est désaccordée, pas le doigté. */
function globalDetune(outcomes: readonly StringOutcome[]): number | null {
  const cents = outcomes.filter((o) => o.cents !== null && Math.abs(o.cents) < 80 && (o.result === 'juste' || o.result === 'fausse')).map((o) => o.cents!);
  if (cents.length < 3) return null;
  const sorted = [...cents].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)]!;
  const sameSide = cents.filter((c) => Math.sign(c) === Math.sign(median) && Math.abs(c) > 10).length;
  return Math.abs(median) > 15 && sameSide >= Math.ceil(cents.length * 0.75) ? median : null;
}

/**
 * Diagnostics classés du plus probable au moins probable, avec cause, correction et mini-exercice.
 * Les règles partent de la forme de l'accord : un doigt voisin qui touche une corde à vide,
 * une case mal pressée, un barré qui ne couvre pas, une mauvaise case, une guitare désaccordée.
 */
export function diagnose(shape: CheckedShape, outcomes: readonly StringOutcome[], openStrings: readonly number[]): Diagnosis[] {
  const groups = new Map<string, Diagnosis>();
  const add = (d: Omit<Diagnosis, 'strings'>, string: number) => {
    const g = groups.get(d.id);
    if (g) {
      if (!g.strings.includes(string)) g.strings.push(string);
    } else groups.set(d.id, { ...d, strings: [string] });
  };

  const detune = globalDetune(outcomes);
  if (detune !== null) {
    groups.set('desaccord', {
      id: 'desaccord',
      strings: outcomes.filter((o) => o.cents !== null).map((o) => num(o.index)),
      title: detune < 0 ? 'Guitare un peu basse' : 'Guitare un peu haute',
      cause: `Toutes les cordes sont décalées du même côté (environ ${Math.round(detune)} cents) : c’est l’accordage, pas tes doigts.`,
      fix: 'Accorde la guitare, puis refais la vérification.',
      mini: { title: 'Accorder puis vérifier', steps: ['Ouvre l’accordeur et accorde les six cordes à moins de 5 cents.', 'Refais un tour : accorder une corde bouge un peu les autres.', 'Relance la vérification de l’accord.'] },
      link: { to: '/outils/accordeur', label: 'Ouvrir l’accordeur' },
    });
  }

  for (const o of outcomes) {
    const fret = shape.frets[o.index]!;
    const n = num(o.index);
    const inBarre = !!shape.barre && o.index >= shape.barre.fromString && o.index <= shape.barre.toString && fret === shape.barre.fret;
    const fretted = (i: number) => i >= 0 && i < 6 && (shape.frets[i] ?? -1) > 0;

    if (o.result === 'etouffee') {
      if (inBarre) {
        add({
          id: 'barre',
          title: 'Le barré ne couvre pas toutes les cordes',
          cause: 'L’index n’appuie pas assez sur cette corde : elle tombe souvent dans un pli du doigt.',
          fix: 'Fais légèrement rouler l’index sur son côté osseux (vers la tête de la guitare), rapproche-le de la frette et garde le coude près du corps. Tire avec le bras plutôt que de serrer avec le pouce.',
          mini: { title: 'Barré corde par corde', steps: ['Pose seulement le barré, sans les autres doigts.', 'Joue chaque corde une à une ; décale l’index de quelques millimètres jusqu’à ce que toutes sonnent.', 'Relâche, repose, recommence : 5 fois.', 'Ajoute ensuite les autres doigts.'] },
          link: { to: '/outils/diagnostic/posture', label: 'Auto-vérification main gauche' },
        }, n);
      } else if (fret === 0 && (fretted(o.index - 1) || fretted(o.index + 1))) {
        const neighbour = fretted(o.index - 1) ? o.index - 1 : o.index + 1;
        const finger = FINGER_NAMES[shape.fingers[neighbour] ?? 0] || 'le doigt';
        add({
          id: 'doigt-voisin',
          title: 'Un doigt touche une corde à vide',
          cause: `La corde à vide est frôlée par ${finger}, posé sur la corde ${num(neighbour)} juste à côté.`,
          fix: 'Arrondis ce doigt pour jouer du bout, presque à la verticale ; ongles courts ; pouce plus bas derrière le manche pour donner de la hauteur aux doigts.',
          mini: { title: 'Doigts en arche', steps: ['Pose l’accord et joue lentement chaque corde.', 'Quand une corde à vide est étouffée, cambre le doigt voisin sans lever les autres.', 'Garde cette position 5 secondes, relâche, repose : 5 fois.'] },
          link: { to: '/outils/diagnostic/posture', label: 'Auto-vérification main gauche' },
        }, n);
      } else if (fret > 0) {
        add({
          id: 'pression',
          title: 'Case mal pressée',
          cause: 'Le doigt est trop loin de la frette, à plat, ou n’appuie pas assez : la corde frise ou s’éteint.',
          fix: 'Place le doigt juste derrière la frette (côté corps de la guitare) et appuie avec le bout. Inutile d’écraser : cherche la pression minimale qui donne un son clair.',
          mini: { title: 'Pression minimale', steps: ['Pose le doigt sur la case, appuie très légèrement : ça frise.', 'Augmente la pression petit à petit jusqu’au son clair, puis arrête-toi là.', 'Rapproche le doigt de la frette et compare.', '5 répétitions par doigt concerné.'] },
          link: { to: '/outils/diagnostic/posture', label: 'Auto-vérification main gauche' },
        }, n);
      } else {
        add({
          id: 'main-qui-touche',
          title: 'Corde à vide étouffée',
          cause: 'La paume de la main droite repose sur la corde, ou le pouce gauche dépasse au-dessus du manche et la touche.',
          fix: 'Décolle la paume droite des cordes pendant la vérification et garde le pouce gauche derrière le manche.',
          mini: { title: 'Corde à vide libre', steps: ['Joue la corde seule, sans former l’accord : elle doit sonner 3 secondes.', 'Forme l’accord et rejoue-la : si elle s’éteint, cherche ce qui la touche.', '5 répétitions.'] },
          link: { to: '/outils/diagnostic/posture', label: 'Auto-vérification posture' },
        }, n);
      }
    } else if (o.result === 'fausse' && detune === null) {
      const heardFret = o.heardMidi !== null ? o.heardMidi - openStrings[o.index]! : null;
      if (fret > 0 && heardFret === 0) {
        add({
          id: 'pas-appuye',
          title: 'Le doigt n’appuie pas la corde',
          cause: 'C’est la corde à vide qui sonne : le doigt prévu n’est pas posé sur cette corde, ou il est à côté.',
          fix: 'Vérifie le schéma : le doigt doit être sur cette corde, à la bonne case, bien du bout.',
          mini: { title: 'Placement lent', steps: ['Pose les doigts un par un en regardant le schéma.', 'Joue chaque corde, corrige, puis relâche tout.', 'Repose l’accord d’un seul geste : 5 fois.'] },
        }, n);
      } else if (o.cents === null || Math.abs(o.cents) >= 70) {
        add({
          id: 'mauvaise-case',
          title: 'Mauvaise case ou mauvaise corde',
          cause: heardFret !== null && heardFret > 0
            ? `On entend ${midiName(o.heardMidi!)}, soit la case ${heardFret} de la corde ${n} au lieu de la case ${fret}.`
            : 'La note entendue ne correspond pas à la case prévue.',
          fix: 'Compare ta main au schéma : compte les cases depuis le sillet et vérifie la corde de chaque doigt.',
          mini: { title: 'Placement lent', steps: ['Pose les doigts un par un en regardant le schéma.', 'Joue la corde fautive seule et compare avec la note de référence.', 'Repose l’accord d’un seul geste : 5 fois.'] },
        }, n);
      } else if (o.cents !== null && o.cents > 0) {
        add({
          id: 'trop-appuye',
          title: 'Note un peu haute',
          cause: 'Le doigt appuie trop fort ou pousse la corde de côté, ce qui la tend et fait monter la note.',
          fix: 'Relâche la pression et pose le doigt bien perpendiculaire à la corde, sans la tirer vers le haut ou le bas.',
          mini: { title: 'Pression juste', steps: ['Joue la note en appuyant fort, puis de moins en moins.', 'Arrête-toi à la pression la plus légère qui sonne clair.', '5 répétitions.'] },
        }, n);
      } else {
        add({
          id: 'corde-basse',
          title: 'Corde un peu basse',
          cause: 'Cette corde est plus basse que les autres : elle est probablement désaccordée.',
          fix: 'Accorde cette corde puis refais la vérification.',
          mini: { title: 'Accorder une corde', steps: ['Ouvre l’accordeur, choisis cette corde.', 'Tends-la doucement jusqu’à moins de 5 cents.', 'Refais la vérification.'] },
          link: { to: '/outils/accordeur', label: 'Ouvrir l’accordeur' },
        }, n);
      }
    } else if (o.result === 'manquante') {
      add({
        id: 'corde-ratee',
        title: 'Corde non entendue',
        cause: 'Aucune attaque entendue : le médiator est passé à côté, ou la corde est complètement bloquée.',
        fix: 'Rejoue-la seule, un peu plus franchement. Si elle ne sonne toujours pas, cherche le doigt ou la paume qui la touche.',
        mini: { title: 'Viser la corde', steps: ['Regarde la corde et pince-la seule, 5 fois, à vitesse lente.', 'Puis enchaîne la corde d’avant et celle-ci, 5 fois.'] },
      }, n);
    } else if (o.result === 'incertaine') {
      add({
        id: 'signal',
        title: 'Mesure incertaine',
        cause: 'Le son reçu ne permet pas de juger cette corde : trop faible, saturé, ou mêlé à du bruit.',
        fix: 'Son clair sans effet, téléphone près du haut-parleur de l’ampli, pièce calme. Refais l’étalonnage si besoin, puis la vérification.',
        mini: { title: 'Préparer le son', steps: ['Canal clair, gain bas, pas d’effet.', 'Téléphone à 20 à 50 cm du haut-parleur.', 'Lance l’étalonnage et vise un écart de plus de 20 dB avec le silence.'] },
        link: { to: '/outils/diagnostic/etalonnage', label: 'Refaire l’étalonnage' },
      }, n);
    }
  }

  const order = ['desaccord', 'doigt-voisin', 'barre', 'pression', 'main-qui-touche', 'pas-appuye', 'mauvaise-case', 'trop-appuye', 'corde-basse', 'corde-ratee', 'signal'];
  return [...groups.values()]
    .map((d) => ({ ...d, strings: d.strings.sort((a, b) => b - a), cause: d.cause }))
    .sort((a, b) => (a.id === 'desaccord' ? -1 : b.id === 'desaccord' ? 1 : b.strings.length - a.strings.length || order.indexOf(a.id) - order.indexOf(b.id)));
}

export function describeStrings(d: Diagnosis): string {
  return list(d.strings);
}

/** Résumé en une phrase, pour l'historique. */
export function summarizeOutcomes(outcomes: readonly StringOutcome[]): string {
  const ok = outcomes.filter((o) => o.result === 'juste').length;
  return ok === outcomes.length ? `Les ${ok} cordes sonnent juste.` : `${ok} corde${ok > 1 ? 's' : ''} sur ${outcomes.length} juste${ok > 1 ? 's' : ''}.`;
}
