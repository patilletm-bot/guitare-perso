import type { TuningId } from '../data/types';
import type { PackSong } from './rockPack';

/**
 * Deuxième pack de morceaux rock et metal (accessibles) : grille d'accords, rythme, conseils, tempos.
 * Pas de paroles ni de tablature note à note. Les grilles marquées 4 ont été recoupées avec un relevé
 * public (Hooktheory, accords à la hauteur réelle) ; celles marquées 3 sont des versions simplifiées
 * ou de mémoire, à vérifier à l'oreille. Les accords sont rapportés à la forme jouée (capo ou accordage).
 */
export const ROCK_PACK_2_SEED_KEY = 'seed:rock-2';

export interface Def {
  title: string;
  artist: string;
  key: string;
  capo?: number;
  tuning?: TuningId;
  orig: number | null;
  work: number;
  diff: 1 | 2 | 3 | 4 | 5;
  tags: string[];
  notes: string;
  next: string;
  rel: 3 | 4;
  sections: [string, ...string[]][];
  rythme: string;
}

const DROP_C =
  'Drop C : Do Sol Do Fa La Ré (choisis « Drop C » dans l’accordeur). Les power chords se font avec un seul doigt à plat sur les 3 cordes graves : la case donne la note (0 = Do, 2 = Ré, 3 = Mi♭, 5 = Fa, 6 = Fa♯, 7 = Sol, 8 = La♭, 10 = Si♭).';
const DEMI_TON = 'Demi-ton plus bas : Mi♭ La♭ Ré♭ Sol♭ Si♭ Mi♭ (choisis « Demi-ton plus bas » dans l’accordeur). Les formes restent les mêmes, le son descend d’un demi-ton comme sur le disque.';

function slug(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Accords dans l'ordre d'apparition, lus sur les lignes de mesures « | … | ». */
function chordsOf(sections: Def['sections']): string[] {
  const out: string[] = [];
  for (const [, ...lines] of sections)
    for (const l of lines)
      if (l.trim().startsWith('|'))
        for (const tok of l.split(/[\s|]+/).filter(Boolean)) if (!out.includes(tok)) out.push(tok);
  return out;
}

export function song(d: Def): PackSong {
  const id = `precharge-${slug(d.title)}`;
  const tuning = d.tuning ?? 'standard';
  const parts: string[] = [];
  if (tuning === 'drop-c') parts.push(`[Accordage]\n${DROP_C}`);
  if (tuning === 'demi-ton-bas') parts.push(`[Accordage]\n${DEMI_TON}`);
  if (d.capo) parts.push(`[Capodastre]\nCapo en case ${d.capo} : les accords sont écrits dans la forme jouée.`);
  for (const [name, ...lines] of d.sections) parts.push(`[${name}]\n${lines.join('\n')}`);
  parts.push(`[Rythme et son]\n${d.rythme}`);
  parts.push(
    `[Tempo]\nTravail lent à ${d.work} BPM.${d.orig ? ` Tempo original : environ ${d.orig} BPM.` : ' Monte progressivement vers le tempo du disque.'}`,
  );
  return {
    versionId: `${id}-v1`,
    reliability: d.rel,
    song: {
      id,
      title: d.title,
      artist: d.artist,
      key: d.key,
      capo: d.capo ?? 0,
      tuning,
      originalTempo: d.orig,
      workTempo: d.work,
      difficulty: d.diff,
      chords: chordsOf(d.sections),
      notes: d.notes,
      nextStep: d.next,
      tags: d.tags,
      scrollSpeed: 14,
    },
    raw: parts.join('\n\n'),
  };
}

export const PALM = 'Attaques vers le bas, palm muting léger (tranche de la main droite posée sur les cordes près du chevalet).';

export const ROCK_PACK_2: readonly PackSong[] = [
  // System of a Down
  song({
    title: 'Toxicity', artist: 'System of a Down', key: 'Cm', tuning: 'drop-c', orig: null, work: 60, diff: 3, rel: 3,
    tags: ['metal', 'drop C', 'power chords'],
    notes: 'Version simplifiée en power chords à un doigt. Mesure ternaire (12/8) : compte « 1-2-3, 2-2-3… ».',
    next: 'Enchaîner couplet puis refrain sans couper le son entre C5 et D5.',
    sections: [
      ['Couplet', '| C5 | Eb5 | C5 | Ab5 |', '| C5 | Eb5 | C5 | Ab5 |', 'Sur le disque, le couplet est joué en accords arpégés ; ici la basse de chaque accord suffit pour suivre.'],
      ['Refrain', '| C5 | Eb5 | D5 C5 | D5 C5 |', 'C5 à vide, D5 case 2, Eb5 case 3, Ab5 case 8.'],
    ],
    rythme: 'Son saturé, attaques franches. Au refrain, coupe le son en relâchant la pression du doigt entre deux accords.',
  }),
  song({
    title: 'Chop Suey!', artist: 'System of a Down', key: 'Gm', tuning: 'drop-c', orig: 127, work: 80, diff: 3, rel: 3,
    tags: ['metal', 'drop C', 'power chords'],
    notes: 'Le couplet est un aller-retour entre deux power chords voisins : idéal pour le doigt à plat. Refrain simplifié (basses seules).',
    next: 'Tenir le couplet complet à 90 BPM, doigt à plat, sans accrocher la 4e corde.',
    sections: [
      ['Couplet', '| Ab5 G5 | Ab5 G5 | Ab5 G5 | Ab5 G5 |', '| Ab5 G5 | F#5 G5 | F#5 G5 | F#5 G5 |', '| F#5 G5 | F#5 |', 'Cases 8 (Ab5), 7 (G5) et 6 (F#5) : le doigt glisse d’une case.'],
      ['Refrain (simplifié)', '| G5 | Eb5 | Bb5 | Eb5 |', '| G5 | Eb5 | Bb5 | Eb5 |'],
    ],
    rythme: `${PALM} Le couplet est rapide : commence très lent, le placement compte plus que la vitesse.`,
  }),
  song({
    title: 'Lonely Day', artist: 'System of a Down', key: 'G#m', capo: 4, orig: 76, work: 60, diff: 2, rel: 3,
    tags: ['ballade', 'capo', '6/8'],
    notes: 'Ballade en 6/8. Avec le capo en case 4, des formes ouvertes simples sonnent à la hauteur du disque (enregistré en accordage abaissé). Couplet simplifié.',
    next: 'Jouer le refrain en entier en arpèges lents, 6 croches par accord.',
    sections: [
      ['Couplet (simplifié)', '| Em | Am | G | B7 |', '| Em | Am | G | B7 |'],
      ['Refrain', '| Em | C | G | B7 |', '| Em | C | G | B7 |'],
      ['Pont', '| Cmaj7 | B7 | D | Em |', '| Cmaj7 | B7 | D | Em |', '| Cmaj7 | B7 |'],
    ],
    rythme: 'Arpèges en 6/8 (1-2-3-4-5-6) pour le couplet, grattage plus plein au refrain.',
  }),
  // Rammstein
  song({
    title: 'Sonne', artist: 'Rammstein', key: 'Bm', orig: 75, work: 60, diff: 2, rel: 3,
    tags: ['metal', 'power chords'],
    notes: 'Grille du refrain, adaptée en power chords en accordage standard (même hauteur que le disque, enregistré en accordage abaissé).',
    next: 'Jouer la grille complète deux fois, en coupant net chaque accord.',
    sections: [
      ['Refrain', '| B5 | E5 | D5 | C5 |', '| B5 | E5 | D5 | C5 |', '| E5 | B5 | G5 | F#5 |', '| E5 | B5 | G5 | F#5 |'],
    ],
    rythme: `${PALM} Rythme lourd et régulier : vise une précision de métronome.`,
  }),
  song({
    title: 'Du hast', artist: 'Rammstein', key: 'Em', orig: 125, work: 85, diff: 2, rel: 3,
    tags: ['metal', 'power chords'],
    notes: 'Grille du refrain en power chords. Le riff du couplet tourne sur la corde grave à vide : écoute-le pour le rythme.',
    next: 'Enchaîner A5, G5, E5 sans regarder le manche.',
    sections: [
      ['Refrain', '| A5 G5 | E5 |', '| A5 G5 | E5 |', '| G5 A5 | G5 A5 |', '| C5 D5 | B5 |', '| A5 G5 | E5 |', '| A5 G5 | E5 |'],
    ],
    rythme: `${PALM} Accents marqués, silences nets : relâche la main gauche pour couper le son.`,
  }),
  song({
    title: 'Engel', artist: 'Rammstein', key: 'Dm', orig: 96, work: 70, diff: 2, rel: 3,
    tags: ['metal', 'accords ouverts'],
    notes: 'Grille du pré-refrain et du refrain. Dsus2 remplace l’accord D7sus2 du relevé (même couleur, plus simple).',
    next: 'Passer de Dm à Dsus2 en levant seulement le majeur.',
    sections: [
      ['Pré-refrain et refrain', '| Dm | Dsus2 | G | Dm |', '| Dm | Dsus2 | G | Dm |'],
    ],
    rythme: 'Croches régulières, son saturé mais pas trop de gain pour garder les accords lisibles.',
  }),
  song({
    title: 'Deutschland', artist: 'Rammstein', key: 'Dm', orig: 121, work: 80, diff: 3, rel: 3,
    tags: ['metal', 'power chords'],
    notes: 'Version simplifiée en power chords : les accords mineurs du relevé sont joués en power chords.',
    next: 'Jouer le refrain sans hésiter sur le passage C5 vers G5.',
    sections: [
      ['Couplet', '| D5 | Eb5 | C5 | D5 |', '| D5 | Eb5 | C5 | D5 |'],
      ['Refrain', '| D5 | G5 | A5 | C5 |', '| G5 | Eb5 | D5 | D5 |'],
    ],
    rythme: `${PALM} Croches très régulières, comme une machine.`,
  }),
  // Linkin Park
  song({
    title: 'In the End', artist: 'Linkin Park', key: 'Em', tuning: 'demi-ton-bas', orig: 105, work: 80, diff: 3, rel: 4,
    tags: ['rock', 'demi-ton', 'barré'],
    notes: 'En accordage un demi-ton plus bas, la grille tombe sur des formes simples. Le B final peut se jouer en B5.',
    next: 'Enchaîner couplet et refrain avec le B (ou B5) en fin de refrain.',
    sections: [
      ['Couplet', '| Em | D | C | D |', '| Em | D | C | D |'],
      ['Refrain', '| Em | G | D | C D |', '| Em | G | D | C B |'],
    ],
    rythme: 'Couplet en notes tenues, refrain en croches saturées.',
  }),
  song({
    title: 'What I’ve Done', artist: 'Linkin Park', key: 'Gm', orig: 120, work: 85, diff: 2, rel: 4,
    tags: ['rock', 'power chords'],
    notes: 'Toute la chanson tourne sur la même grille. En power chords ici ; version complète : Gm Bb F Cm en barrés.',
    next: 'Jouer la grille avec le passage Eb5 F5 du pré-refrain.',
    sections: [
      ['Couplet et refrain', '| G5 | Bb5 | F5 | C5 |', '| G5 | Bb5 | F5 | C5 |'],
      ['Pré-refrain', '| Eb5 | F5 |'],
    ],
    rythme: `${PALM} Le refrain se joue plus ouvert, sans palm muting.`,
  }),
  song({
    title: 'Shadow of the Day', artist: 'Linkin Park', key: 'B', capo: 4, orig: 108, work: 80, diff: 2, rel: 4,
    tags: ['ballade rock', 'capo'],
    notes: 'Grille du refrain relevée. Avec le capo en case 4, formes ouvertes faciles.',
    next: 'Jouer le refrain complet en grattage doux, sans couper entre Em et C.',
    sections: [
      ['Refrain', '| G | Am7 | Em | C |', '| G | Am7 | Em | C |', '| G | D | Em | C |', '| D | G | Am7 | Em | C |'],
    ],
    rythme: 'Grattage souple bas, bas-haut, haut-bas-haut.',
  }),
  song({
    title: 'Castle of Glass', artist: 'Linkin Park', key: 'C#m', capo: 4, orig: 108, work: 80, diff: 2, rel: 3,
    tags: ['rock', 'capo'],
    notes: 'Seule la grille du refrain est relevée. Capo en case 4.',
    next: 'Jouer le refrain en boucle, en croches régulières.',
    sections: [['Refrain', '| F | C | G | Am |', '| F | C | G | G |']],
    rythme: 'Croches régulières, grattage léger.',
  }),
  song({
    title: 'Somewhere I Belong', artist: 'Linkin Park', key: 'Bbm', capo: 1, orig: 81, work: 66, diff: 2, rel: 4,
    tags: ['rock', 'capo'],
    notes: 'Avec le capo en case 1, la grille Bbm devient Am. Le refrain passe en majeur (A).',
    next: 'Enchaîner le refrain : A, C, Fmaj7, D sans s’arrêter.',
    sections: [
      ['Couplet', '| Am | Fmaj7 | G | Dm |', '| Am | Fmaj7 | G | Dm |'],
      ['Refrain', '| A | C | Fmaj7 | D |', '| A | C | Fmaj7 | D |', '| A | C | Fmaj7 | D |', '| A | C | G | D | Am |'],
    ],
    rythme: 'Couplet en arpèges, refrain en croches saturées.',
  }),
  song({
    title: 'Burn It Down', artist: 'Linkin Park', key: 'Dm', orig: 110, work: 80, diff: 2, rel: 3,
    tags: ['rock'],
    notes: 'Grille du refrain, simplifiée : les basses C/E et G/B deviennent C et G.',
    next: 'Faire tourner la grille 4 fois à 90 BPM.',
    sections: [['Refrain', '| Dm | C | F | Am G |', '| Dm | C | F | Am G |']],
    rythme: 'Croches régulières, accents sur les temps 2 et 4.',
  }),
  // Metallica
  song({
    title: 'Fade to Black', artist: 'Metallica', key: 'Am', orig: 114, work: 75, diff: 3, rel: 3,
    tags: ['metal', 'ballade', 'arpèges'],
    notes: 'Grilles du couplet, du refrain et de la fin. L’intro arpégée est plus difficile : commence par le couplet.',
    next: 'Jouer le couplet en arpèges, puis enchaîner le refrain.',
    sections: [
      ['Couplet', '| Am | C | G | Em |', '| Am | C | G | Em |'],
      ['Refrain', '| Asus2 Am | C | Asus2 Am | D |', '| Em | C | G | Asus2 Am |', '| C | Asus2 Am | G F#m | Em |'],
      ['Fin', '| Bm | A | G | A |'],
    ],
    rythme: 'Arpèges son clair au couplet, son saturé pour la fin.',
  }),
  // Green Day
  song({
    title: 'Basket Case', artist: 'Green Day', key: 'Eb', tuning: 'demi-ton-bas', orig: 170, work: 110, diff: 3, rel: 4,
    tags: ['punk rock', 'power chords', 'demi-ton'],
    notes: 'Tout en power chords. Le morceau est rapide : travaille d’abord les changements très lentement.',
    next: 'Jouer le couplet à 120 BPM en croches.',
    sections: [
      ['Couplet', '| D5 | A5 | B5 | F#5 |', '| G5 | D5 | A5 | A5 |'],
      ['Refrain', '| G5 A5 | D5 | G5 A5 | D5 |', '| G5 A5 | D5 | C5 B5 | G5 |', '| A5 D5 | A5 B5 | A5 D5 | A5 B5 |', '| A5 |'],
    ],
    rythme: 'Croches en attaques vers le bas, palm muting au couplet, ouvert au refrain.',
  }),
  song({
    title: 'Wake Me Up When September Ends', artist: 'Green Day', key: 'G', orig: 105, work: 80, diff: 2, rel: 4,
    tags: ['ballade rock', 'accords ouverts'],
    notes: 'Grille simplifiée : la basse descendante (G, G/F♯, Em7, G/D) est ramenée à G et Em7. Le passage C vers Cm est la couleur du morceau.',
    next: 'Réussir le changement C vers Cm sans couper le rythme.',
    sections: [
      ['Couplet', '| G | G | Em7 | Em7 |', '| C | Cm | G | G |'],
      ['Pré-refrain', '| Em | Bm | C | G |', '| Em | Bm | C | D |'],
    ],
    rythme: 'Arpèges son clair au début, grattage plus fort quand le groupe entre.',
  }),
  song({
    title: 'American Idiot', artist: 'Green Day', key: 'Ab', tuning: 'demi-ton-bas', orig: 186, work: 120, diff: 3, rel: 4,
    tags: ['punk rock', 'power chords', 'demi-ton'],
    notes: 'Power chords, ordre des accords relevé ; écoute le disque pour placer les changements dans la mesure.',
    next: 'Tenir le couplet à 130 BPM.',
    sections: [
      ['Couplet', '| A5 | D5 | G5 | D5 |', '| A5 | G5 |'],
      ['Refrain', '| D5 | A5 | E5 | A5 |', '| D5 | A5 | E5 |'],
    ],
    rythme: 'Croches en attaques vers le bas, très régulières.',
  }),
  song({
    title: '21 Guns', artist: 'Green Day', key: 'Dm', orig: 79, work: 66, diff: 3, rel: 4,
    tags: ['rock', 'barré'],
    notes: 'Le refrain passe en Fa majeur. Bb en barré, ou Bb5 en simplification.',
    next: 'Enchaîner le refrain complet sans perdre le tempo sur Bb.',
    sections: [
      ['Couplet', '| Dm | Bb | F | C |', '| Dm | Bb | F | C |'],
      ['Refrain', '| F | C | Dm | C |', '| Bb | F | C | C |'],
      ['Pont', '| Dm | Bb | F | A |', '| Dm | Bb | F | A |'],
    ],
    rythme: 'Couplet en arpèges, refrain en grattage plein.',
  }),
  song({
    title: 'When I Come Around', artist: 'Green Day', key: 'G', tuning: 'demi-ton-bas', orig: 99, work: 80, diff: 2, rel: 4,
    tags: ['punk rock', 'demi-ton'],
    notes: 'Une grille de quatre accords qui tourne tout le morceau, avec un refrain A C.',
    next: 'Jouer la grille du couplet 8 fois en croches.',
    sections: [
      ['Couplet', '| G | D | Em | C |', '| G | D | Em | C |'],
      ['Refrain', '| A | C | A | C |', '| G | D | Em | C |'],
    ],
    rythme: 'Croches avec palm muting léger au couplet.',
  }),
  song({
    title: 'Good Riddance (Time of Your Life)', artist: 'Green Day', key: 'G', orig: 95, work: 75, diff: 2, rel: 3,
    tags: ['ballade', 'accords ouverts'],
    notes: 'Grille de mémoire, à vérifier à l’oreille. Garde l’annulaire et l’auriculaire en place entre G, Cadd9 et D.',
    next: 'Jouer couplet et refrain en grattage alterné, sans regarder.',
    sections: [
      ['Couplet', '| G | G | Cadd9 | D |', '| G | G | Cadd9 | D |'],
      ['Refrain', '| Em | D | C | G |', '| Em | D | C | G |', '| Em | G | Em | G |', '| D | D |'],
    ],
    rythme: 'Grattage en doubles croches régulières, avec la note de basse plus marquée.',
  }),
  // Nightwish
  song({
    title: 'Wish I Had an Angel', artist: 'Nightwish', key: 'Em', orig: 159, work: 100, diff: 3, rel: 4,
    tags: ['metal symphonique', 'accords ouverts'],
    notes: 'Grilles relevées. Rapide : travaille d’abord en blanches, un accord tous les deux temps.',
    next: 'Jouer le refrain complet à 110 BPM.',
    sections: [
      ['Intro', '| Am | Em | Am | Em |', '| C | D | Em | Em |'],
      ['Couplet', '| Em | C | G | D |', '| Em | C | G | D |', '| C | Em | C | G | D |'],
      ['Refrain', '| Em | C | G | D |', '| Am | Em | D | G |', '| Am | C | Bm | Em |'],
    ],
    rythme: `${PALM}`,
  }),
  // Deep Purple
  song({
    title: 'Highway Star', artist: 'Deep Purple', key: 'Gm', orig: 173, work: 110, diff: 3, rel: 3,
    tags: ['hard rock', 'power chords'],
    notes: 'Version en power chords des grilles relevées. Le pré-refrain descend d’une case à la fois (F5, E5, Eb5).',
    next: 'Enchaîner couplet et pré-refrain à 120 BPM.',
    sections: [
      ['Couplet', '| G5 | Bb5 | C5 | Bb5 |', '| G5 | Bb5 | C5 | Bb5 |'],
      ['Pré-refrain', '| F5 | E5 | Eb5 | F5 |'],
      ['Refrain', '| A5 | C5 D5 | C5 D5 | C5 D5 |', '| F5 G5 | A5 | D5 C5 |'],
    ],
    rythme: 'Croches serrées, son crunch.',
  }),
  // ZZ Top
  song({
    title: 'Gimme All Your Lovin’', artist: 'ZZ Top', key: 'C', orig: 122, work: 90, diff: 2, rel: 3,
    tags: ['blues rock', 'power chords'],
    notes: 'Trois power chords seulement. L’ordre des accords est relevé ; place-les dans la mesure en écoutant le disque.',
    next: 'Jouer intro, couplet et refrain à 100 BPM.',
    sections: [
      ['Intro', '| C5 F5 Bb5 | C5 F5 Bb5 | C5 F5 Bb5 | C5 F5 Bb5 | C5 |'],
      ['Couplet', '| Bb5 C5 F5 | Bb5 C5 F5 | Bb5 C5 F5 | Bb5 C5 F5 | Bb5 C5 |'],
      ['Refrain', '| Bb5 F5 C5 | Bb5 F5 C5 |'],
    ],
    rythme: 'Croches régulières et sèches, son crunch.',
  }),
  // Evanescence
  song({
    title: 'Bring Me to Life', artist: 'Evanescence', key: 'Em', orig: 95, work: 75, diff: 3, rel: 4,
    tags: ['metal', 'accords ouverts'],
    notes: 'Grilles relevées. Am(add9) du couplet joué ici en Am.',
    next: 'Jouer le refrain et sa suite (C D Em) sans s’arrêter.',
    sections: [
      ['Couplet', '| Em | Am | Em | Am |'],
      ['Refrain', '| Em | G | D | Em G D | Em |'],
      ['Après le refrain', '| C | D | Em | C D Em |', '| F#m | G | Bm |'],
    ],
    rythme: `${PALM} Le refrain se joue plus ouvert.`,
  }),
  // Foo Fighters
  song({
    title: 'Best of You', artist: 'Foo Fighters', key: 'E', capo: 4, orig: 126, work: 90, diff: 2, rel: 4,
    tags: ['rock', 'capo'],
    notes: 'Avec le capo en case 4, la grille tombe sur Am7, F et G.',
    next: 'Jouer couplet et refrain à 100 BPM.',
    sections: [
      ['Intro', '| Am7 | F | Am7 | F |'],
      ['Couplet', '| Am7 | F | Am7 | F |', '| G | F |'],
      ['Refrain', '| Am | G | F | F |', '| Am | G | F | F |', '| Am | G | F | F |'],
    ],
    rythme: 'Croches puissantes au refrain, plus retenues au couplet.',
  }),
  // Blink-182
  song({
    title: 'All the Small Things', artist: 'Blink-182', key: 'C', orig: 150, work: 110, diff: 2, rel: 4,
    tags: ['punk rock', 'power chords'],
    notes: 'Trois power chords seulement : parfait pour la vitesse de la main droite.',
    next: 'Tenir la grille à 130 BPM en croches.',
    sections: [
      ['Couplet', '| C5 | G5 | F5 | G5 |', '| C5 | G5 | F5 | G5 |'],
      ['Pré-refrain', '| C5 | G5 | F5 | C5 | G5 | F5 |'],
      ['Pont', '| C5 | F5 | G5 | G5 |'],
    ],
    rythme: 'Croches en attaques vers le bas.',
  }),
  song({
    title: 'I Miss You', artist: 'Blink-182', key: 'B', capo: 4, orig: 111, work: 85, diff: 2, rel: 3,
    tags: ['rock', 'capo'],
    notes: 'Grille simplifiée (sans les basses descendantes). Capo en case 4.',
    next: 'Enchaîner couplet et refrain en arpèges.',
    sections: [
      ['Couplet', '| G | G | Em7 | Em7 |', '| G | G | Em7 | Em7 |'],
      ['Refrain', '| G | Asus2 | G | Dsus4 |', '| Cadd9 | Cadd9 |'],
    ],
    rythme: 'Arpèges réguliers, son clair.',
  }),
  // The Killers
  song({
    title: 'Mr. Brightside', artist: 'The Killers', key: 'Db', capo: 1, orig: 148, work: 100, diff: 2, rel: 4,
    tags: ['rock', 'capo'],
    notes: 'Avec le capo en case 1 : C et Fmaj7 au couplet. Basse descendante C/B simplifiée en C.',
    next: 'Jouer le refrain en croches à 110 BPM.',
    sections: [
      ['Couplet', '| C | C | Fmaj7 | Fmaj7 |', '| C | C | Fmaj7 | Fmaj7 |'],
      ['Pré-refrain', '| Am | G | F | F |', '| Am | G | F | F |'],
      ['Refrain', '| C | F | Am7 | G |', '| C | F | Am7 | G |'],
    ],
    rythme: 'Croches continues, attaques vers le bas.',
  }),
  // Classiques du rock
  song({
    title: 'Smells Like Teen Spirit', artist: 'Nirvana', key: 'F', orig: 117, work: 85, diff: 3, rel: 4,
    tags: ['grunge', 'power chords'],
    notes: 'Quatre power chords pour tout le morceau. Les coups étouffés entre les accords donnent le groove.',
    next: 'Jouer la grille avec les coups étouffés, sans accélérer.',
    sections: [['Grille (tout le morceau)', '| F5 Bb5 | Ab5 Db5 |', '| F5 Bb5 | Ab5 Db5 |']],
    rythme: 'Doubles croches : relâche la main gauche pour les coups étouffés. Couplet calme, refrain saturé.',
  }),
  song({
    title: 'Knockin’ on Heaven’s Door', artist: 'Guns N’ Roses (chanson de Bob Dylan)', key: 'G', orig: null, work: 70, diff: 1, rel: 4,
    tags: ['rock', 'accords ouverts', 'débutant'],
    notes: 'Trois puis quatre accords ouverts : un classique pour les changements.',
    next: 'Jouer la grille 8 fois sans arrêt.',
    sections: [['Grille (tout le morceau)', '| G | D | Am | Am |', '| G | D | C | C |']],
    rythme: 'Bas, bas-haut, haut-bas-haut.',
  }),
  song({
    title: 'Paranoid', artist: 'Black Sabbath', key: 'Em', orig: 163, work: 110, diff: 3, rel: 3,
    tags: ['hard rock', 'power chords'],
    notes: 'Version simplifiée de mémoire : le riff joue sur E5 avec des passages par D5 et G5.',
    next: 'Tenir le couplet en croches à 120 BPM.',
    sections: [
      ['Couplet', '| E5 | E5 | D5 G5 | D5 E5 |'],
      ['Passage', '| C5 D5 | E5 | C5 D5 | E5 |'],
    ],
    rythme: 'Croches rapides et sèches.',
  }),
  song({
    title: 'Iron Man', artist: 'Black Sabbath', key: 'Bm', orig: null, work: 70, diff: 2, rel: 4,
    tags: ['hard rock', 'power chords', 'riff'],
    notes: 'Le riff principal en power chords : B5, D5, E5 puis G5 et F#5 en alternance.',
    next: 'Jouer le riff 4 fois en tenant les notes longues.',
    sections: [['Riff', '| B5 | D5 | D5 E5 | E5 |', '| G5 F#5 G5 F#5 | G5 F#5 | D5 | D5 E5 E5 |']],
    rythme: 'Lent et lourd, chaque accord bien tenu.',
  }),
  song({
    title: 'You Really Got Me', artist: 'The Kinks', key: 'G', orig: null, work: 90, diff: 2, rel: 3,
    tags: ['rock', 'power chords', 'riff'],
    notes: 'Le riff de deux power chords monte d’un ton à chaque partie. Grille de mémoire.',
    next: 'Jouer le riff sur les trois hauteurs.',
    sections: [
      ['Couplet', '| F5 G5 | F5 G5 |'],
      ['Montée', '| G5 A5 | G5 A5 |'],
      ['Refrain', '| C5 D5 | C5 D5 |'],
    ],
    rythme: 'Attaques franches, le premier accord en levée.',
  }),
  song({
    title: 'Wild Thing', artist: 'The Troggs', key: 'A', orig: null, work: 90, diff: 1, rel: 4,
    tags: ['rock', 'accords ouverts', 'débutant'],
    notes: 'Trois accords en boucle : un des premiers riffs à apprendre.',
    next: 'Jouer la boucle 8 fois sans regarder.',
    sections: [['Grille (tout le morceau)', '| A D | E D |', '| A D | E D |']],
    rythme: 'Grattage vers le bas, accents marqués.',
  }),
  song({
    title: 'The House of the Rising Sun', artist: 'The Animals', key: 'Am', orig: null, work: 70, diff: 2, rel: 4,
    tags: ['rock', 'arpèges', '6/8'],
    notes: 'Arpèges en 6/8 sur une grille de six accords. F en barré, ou Fmaj7 pour simplifier.',
    next: 'Jouer la grille complète en arpèges, 6 croches par accord.',
    sections: [['Grille', '| Am | C | D | F |', '| Am | C | E | E |', '| Am | C | D | F |', '| Am | E | Am | E |']],
    rythme: 'Arpège : basse, puis cordes aiguës montantes et descendantes (1-2-3-4-5-6).',
  }),
  song({
    title: 'Highway to Hell', artist: 'AC/DC', key: 'A', orig: 116, work: 85, diff: 2, rel: 3,
    tags: ['hard rock', 'accords ouverts'],
    notes: 'Grille de mémoire. Dans l’original, D se joue en D/F♯ (pouce sur la 6e corde, case 2).',
    next: 'Jouer la grille en coupant net après chaque accord.',
    sections: [
      ['Couplet', '| A | D G | D G | D A |', '| A | D G | D G | D A |'],
      ['Refrain', '| A | D G | D G |', '| D | A |'],
    ],
    rythme: 'Accords plaqués avec silences : le groove est dans les blancs.',
  }),
  song({
    title: 'Sweet Home Alabama', artist: 'Lynyrd Skynyrd', key: 'D', orig: 98, work: 80, diff: 2, rel: 4,
    tags: ['rock sudiste', 'accords ouverts'],
    notes: 'Une seule grille pour tout le morceau.',
    next: 'Jouer la grille 8 fois en gardant le groove.',
    sections: [['Grille (tout le morceau)', '| D Cadd9 | G |', '| D Cadd9 | G |']],
    rythme: 'Doubles croches légères, accents sur 2 et 4.',
  }),
  song({
    title: 'Bad Moon Rising', artist: 'Creedence Clearwater Revival', key: 'D', orig: 180, work: 120, diff: 1, rel: 4,
    tags: ['rock', 'accords ouverts', 'débutant'],
    notes: 'Trois accords ouverts, tempo vif.',
    next: 'Jouer couplet et refrain à 140 BPM.',
    sections: [
      ['Couplet', '| D | A G | D | D |'],
      ['Refrain', '| G | G | D | D |', '| A | G | D | D |'],
    ],
    rythme: 'Bas, bas-haut, rythme country rock.',
  }),
  song({
    title: 'Have You Ever Seen the Rain', artist: 'Creedence Clearwater Revival', key: 'C', orig: 116, work: 90, diff: 2, rel: 4,
    tags: ['rock', 'accords ouverts'],
    notes: 'Grille simple ; la basse de passage C/B est omise.',
    next: 'Enchaîner couplet et refrain.',
    sections: [
      ['Couplet', '| C | C | G | C |', '| C | C | G | C |'],
      ['Refrain', '| F | G | C | Am |', '| F | G | C | C |'],
    ],
    rythme: 'Croches régulières, bas-haut.',
  }),
  song({
    title: 'Zombie', artist: 'The Cranberries', key: 'Em', orig: 84, work: 70, diff: 1, rel: 4,
    tags: ['rock', 'accords ouverts', 'débutant'],
    notes: 'Quatre accords pour tout le morceau. D peut se jouer en D/F♯.',
    next: 'Jouer la grille avec un son saturé au refrain.',
    sections: [['Grille (tout le morceau)', '| Em | C | G | D |', '| Em | C | G | D |']],
    rythme: 'Couplet en arpèges ou grattage léger, refrain saturé en croches.',
  }),
  song({
    title: 'Wonderwall', artist: 'Oasis', key: 'F#m', capo: 2, orig: 87, work: 70, diff: 2, rel: 3,
    tags: ['rock', 'capo'],
    notes: 'Garde annulaire et auriculaire sur les cases 3 des cordes 1 et 2 pendant toute la grille. Asus4 remplace A7sus4.',
    next: 'Jouer la grille du couplet en doubles croches.',
    sections: [
      ['Couplet', '| Em7 | G | Dsus4 | Asus4 |', '| Em7 | G | Dsus4 | Asus4 |'],
      ['Refrain', '| C | Em7 | G | Em7 |', '| C | Em7 | G | Em7 |'],
    ],
    rythme: 'Doubles croches avec accents décalés.',
  }),
  song({
    title: 'Creep', artist: 'Radiohead', key: 'G', orig: 92, work: 75, diff: 3, rel: 4,
    tags: ['rock', 'barré'],
    notes: 'Quatre accords pour tout le morceau ; B et Cm en barré.',
    next: 'Réussir le passage G vers B en barré.',
    sections: [['Grille (tout le morceau)', '| G | B | C | Cm |', '| G | B | C | Cm |']],
    rythme: 'Arpèges au couplet, grattage saturé au refrain.',
  }),
  song({
    title: 'Hotel California', artist: 'Eagles', key: 'Bm', capo: 7, orig: 74, work: 60, diff: 3, rel: 4,
    tags: ['rock', 'capo'],
    notes: 'Capo en case 7 : formes simples. F en barré.',
    next: 'Jouer la grille du couplet en arpèges.',
    sections: [
      ['Couplet', '| Am | E | G | D |', '| F | C | Dm | E |'],
      ['Refrain', '| F | C | E | Am |', '| F | C | Dm | E |'],
    ],
    rythme: 'Arpèges réguliers, son clair.',
  }),
  song({
    title: 'Wish You Were Here', artist: 'Pink Floyd', key: 'G', orig: 60, work: 54, diff: 2, rel: 4,
    tags: ['rock', 'accords ouverts'],
    notes: 'Asus4 remplace A7sus4. Le solo d’intro n’est pas inclus.',
    next: 'Jouer intro et couplet en grattage doux.',
    sections: [
      ['Intro', '| Em7 G | Em7 G | Em7 Asus4 | Em7 Asus4 | G |'],
      ['Couplet', '| C | D | Am | G |', '| D | C | Am | G |'],
    ],
    rythme: 'Grattage souple, accents sur 2 et 4.',
  }),
  song({
    title: 'Comfortably Numb', artist: 'Pink Floyd', key: 'Bm', orig: 63, work: 56, diff: 3, rel: 3,
    tags: ['rock', 'barré'],
    notes: 'Grille de mémoire, à vérifier à l’oreille.',
    next: 'Jouer le couplet en Bm barré.',
    sections: [
      ['Couplet', '| Bm | A | G | Em |', '| Bm | Bm |'],
      ['Refrain', '| D | A | D | A |', '| C | G | C | G |'],
    ],
    rythme: 'Notes tenues, grattage lent.',
  }),
  song({
    title: 'Hey Joe', artist: 'Jimi Hendrix', key: 'E', orig: null, work: 70, diff: 2, rel: 4,
    tags: ['rock', 'accords ouverts'],
    notes: 'La grille descend par quintes : C, G, D, A, E.',
    next: 'Jouer la grille en boucle sans regarder.',
    sections: [['Grille', '| C G | D A | E | E |']],
    rythme: 'Croches avec accents, son crunch.',
  }),
  song({
    title: 'All Along the Watchtower', artist: 'Jimi Hendrix (chanson de Bob Dylan)', key: 'C#m', capo: 4, orig: null, work: 80, diff: 2, rel: 4,
    tags: ['rock', 'capo'],
    notes: 'Avec le capo en case 4 : Am, G, F, comme la version de Hendrix.',
    next: 'Jouer la grille 8 fois en gardant le groove.',
    sections: [['Grille (tout le morceau)', '| Am G | F G |', '| Am G | F G |']],
    rythme: 'Doubles croches, accents décalés.',
  }),
  song({
    title: 'I Love Rock ’n’ Roll', artist: 'Joan Jett & the Blackhearts', key: 'E', orig: 94, work: 80, diff: 1, rel: 3,
    tags: ['rock', 'power chords', 'débutant'],
    notes: 'Trois power chords ; grille de mémoire.',
    next: 'Jouer la grille en croches lourdes.',
    sections: [['Grille', '| E5 | A5 B5 |', '| E5 | A5 B5 |']],
    rythme: 'Croches lourdes, accents sur 2 et 4.',
  }),
  song({
    title: 'Livin’ on a Prayer', artist: 'Bon Jovi', key: 'Em', orig: 123, work: 90, diff: 2, rel: 3,
    tags: ['hard rock', 'accords ouverts'],
    notes: 'Grille de mémoire, à vérifier à l’oreille.',
    next: 'Enchaîner couplet et refrain.',
    sections: [
      ['Couplet', '| Em | Em | C D | Em |'],
      ['Refrain', '| Em C | D G | C D | Em |'],
    ],
    rythme: `${PALM} Le refrain se joue ouvert.`,
  }),
  song({
    title: 'It’s My Life', artist: 'Bon Jovi', key: 'Cm', orig: 120, work: 85, diff: 2, rel: 3,
    tags: ['hard rock', 'power chords'],
    notes: 'Grille de mémoire en power chords.',
    next: 'Jouer la grille en croches.',
    sections: [['Refrain', '| C5 | Ab5 | Eb5 | Bb5 |', '| C5 | Ab5 | Eb5 | Bb5 |']],
    rythme: `${PALM}`,
  }),
  song({
    title: 'Eye of the Tiger', artist: 'Survivor', key: 'Cm', orig: 109, work: 80, diff: 2, rel: 3,
    tags: ['rock', 'power chords', 'riff'],
    notes: 'Le riff en power chords. Le couplet reste autour de C5 avec des passages par Bb5 et Ab5 : écoute pour placer les changements.',
    next: 'Jouer le riff avec des silences nets.',
    sections: [['Riff', '| C5 | C5 Bb5 C5 | C5 Bb5 C5 | C5 Bb5 Ab5 |']],
    rythme: 'Accords plaqués, silences nets entre les coups.',
  }),
  song({
    title: 'Summer of ’69', artist: 'Bryan Adams', key: 'D', orig: 139, work: 100, diff: 3, rel: 4,
    tags: ['rock', 'barré'],
    notes: 'Le pont passe par F, Bb et C en barré.',
    next: 'Réussir le pont F, Bb, C.',
    sections: [
      ['Couplet', '| D | D | A | A |', '| D | D | A | A |'],
      ['Pré-refrain', '| Bm | A | D | G |', '| Bm | A | D | G |'],
      ['Pont', '| F | Bb | C | Bb |', '| F | Bb | C | Bb |'],
    ],
    rythme: `${PALM}`,
  }),
  song({
    title: 'Seven Nation Army', artist: 'The White Stripes', key: 'Em', orig: 124, work: 90, diff: 2, rel: 4,
    tags: ['rock', 'power chords', 'riff'],
    notes: 'Version en power chords du riff (joué en notes seules sur le disque).',
    next: 'Jouer le riff 8 fois, bien en place.',
    sections: [['Riff', '| E5 E5 G5 E5 | D5 C5 | B5 | B5 |']],
    rythme: 'Notes tenues, son saturé.',
  }),
  song({
    title: 'Rockin’ in the Free World', artist: 'Neil Young', key: 'Em', orig: 130, work: 90, diff: 1, rel: 4,
    tags: ['rock', 'accords ouverts', 'débutant'],
    notes: 'Trois accords pour tout le morceau.',
    next: 'Jouer la grille en croches saturées.',
    sections: [['Grille (tout le morceau)', '| Em | D | C | C |']],
    rythme: 'Croches saturées.',
  }),
  song({
    title: 'Californication', artist: 'Red Hot Chili Peppers', key: 'Am', orig: 96, work: 80, diff: 2, rel: 3,
    tags: ['rock', 'accords ouverts'],
    notes: 'Grille de mémoire, à vérifier à l’oreille.',
    next: 'Jouer couplet et refrain en arpèges.',
    sections: [
      ['Couplet', '| Am | F | Am | F |'],
      ['Refrain', '| C | G | D | Am |'],
    ],
    rythme: 'Arpèges légers au couplet.',
  }),
  song({
    title: 'Paint It Black', artist: 'The Rolling Stones', key: 'Em', orig: null, work: 90, diff: 2, rel: 3,
    tags: ['rock', 'accords ouverts'],
    notes: 'Grille de mémoire, à vérifier à l’oreille.',
    next: 'Jouer la grille en croches.',
    sections: [['Couplet', '| Em | B7 | Em | B7 |', '| Em | D | G | D |', '| Em | B7 |']],
    rythme: 'Croches régulières.',
  }),
  song({
    title: 'Johnny B. Goode', artist: 'Chuck Berry', key: 'Bb', capo: 1, orig: 168, work: 110, diff: 2, rel: 4,
    tags: ['rock’n’roll', 'blues'],
    notes: 'Blues en 12 mesures, joué en La avec le capo en case 1.',
    next: 'Jouer le cycle de 12 mesures 4 fois.',
    sections: [['Blues (12 mesures)', '| A | A | A | A |', '| D | D | A | A |', '| E | E | A | A |']],
    rythme: 'Croches rapides, rythme rock’n’roll.',
  }),
  song({
    title: 'Free Fallin’', artist: 'Tom Petty', key: 'F', capo: 3, orig: 84, work: 70, diff: 1, rel: 4,
    tags: ['rock', 'capo', 'débutant'],
    notes: 'Une grille pour tout le morceau ; capo en case 3.',
    next: 'Jouer la grille 8 fois.',
    sections: [['Grille (tout le morceau)', '| D Dsus4 | D A |']],
    rythme: 'Doubles croches légères.',
  }),
  song({
    title: 'Hurt', artist: 'Johnny Cash (chanson de Nine Inch Nails)', key: 'Am', orig: null, work: 70, diff: 2, rel: 4,
    tags: ['rock', 'accords ouverts', 'arpèges'],
    notes: 'Couplet en arpèges, refrain plus plein.',
    next: 'Jouer le couplet et le refrain.',
    sections: [
      ['Couplet', '| Am | C | D | Am |', '| C | D |'],
      ['Refrain', '| G | Am | F | C |', '| G | Am | F | G |'],
    ],
    rythme: 'Arpèges au couplet, grattage au refrain.',
  }),
  song({
    title: 'Behind Blue Eyes', artist: 'The Who', key: 'Em', orig: null, work: 80, diff: 2, rel: 3,
    tags: ['rock', 'accords ouverts'],
    notes: 'Grille de mémoire, à vérifier à l’oreille.',
    next: 'Jouer le couplet en arpèges.',
    sections: [
      ['Couplet', '| Em | G | D | Cadd9 |', '| Asus2 | Asus2 |'],
      ['Refrain', '| C | D | G | C |'],
    ],
    rythme: 'Arpèges son clair.',
  }),
  song({
    title: 'Paradise City', artist: 'Guns N’ Roses', key: 'G', orig: null, work: 90, diff: 2, rel: 3,
    tags: ['hard rock', 'accords ouverts'],
    notes: 'Grille du refrain, de mémoire.',
    next: 'Jouer le refrain en croches.',
    sections: [['Refrain', '| G | C | F C | G |', '| G | C | F C | G |']],
    rythme: 'Croches, son crunch.',
  }),
  song({
    title: 'Sweet Child O’ Mine', artist: 'Guns N’ Roses', key: 'D', tuning: 'demi-ton-bas', orig: 125, work: 90, diff: 3, rel: 3,
    tags: ['hard rock', 'demi-ton'],
    notes: 'Grilles de mémoire ; le riff d’intro (notes seules) n’est pas inclus.',
    next: 'Jouer couplet et refrain.',
    sections: [
      ['Couplet', '| D | D | C | C |', '| G | G | D | D |'],
      ['Refrain', '| A | C | D | D |'],
    ],
    rythme: 'Croches, son crunch.',
  }),
  song({
    title: 'Gloria', artist: 'Them', key: 'E', orig: null, work: 90, diff: 1, rel: 4,
    tags: ['rock', 'accords ouverts', 'débutant'],
    notes: 'Trois accords en boucle.',
    next: 'Jouer la boucle 8 fois.',
    sections: [['Grille (tout le morceau)', '| E D | A E |']],
    rythme: 'Croches régulières.',
  }),
  song({
    title: 'Louie Louie', artist: 'The Kingsmen', key: 'A', orig: null, work: 90, diff: 1, rel: 4,
    tags: ['rock', 'accords ouverts', 'débutant'],
    notes: 'La grille la plus célèbre du rock garage.',
    next: 'Jouer la boucle 8 fois.',
    sections: [['Grille (tout le morceau)', '| A D | Em D |']],
    rythme: 'Rythme 1-2-3, 1-2.',
  }),
];
