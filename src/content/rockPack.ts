import type { Song } from '../data/types';

/**
 * Morceaux rock préchargés : fiches de travail personnelles (grille d'accords, rythme, conseils, tempos).
 * Pas de paroles ni de tablature note à note (protégées) : tu peux ajouter ta propre version via l'import.
 * Chaque fiche indique son niveau de fiabilité ; les grilles ont été recoupées avec des relevés publics.
 */
export interface PackSong {
  song: Omit<Song, 'createdAt' | 'lastPracticedAt' | 'updatedAt' | 'status' | 'progress' | 'favorite' | 'origin' | 'practice' | 'notes' | 'tags'> & {
    notes: string;
    tags: string[];
    scrollSpeed: number;
  };
  versionId: string;
  raw: string;
  reliability: 3 | 4 | 5;
}

export const ROCK_PACK_SEED_KEY = 'seed:rock-1';

export const ROCK_PACK: readonly PackSong[] = [
  {
    versionId: 'precharge-smoke-on-the-water-v1',
    reliability: 4,
    song: {
      id: 'precharge-smoke-on-the-water',
      title: 'Smoke on the Water',
      artist: 'Deep Purple',
      key: 'Gm',
      capo: 0,
      tuning: 'standard',
      originalTempo: 112,
      workTempo: 80,
      difficulty: 2,
      chords: ['G5', 'Bb5', 'C5', 'Db5', 'F5', 'Ab5'],
      notes: 'Tout en power chords. Le riff le plus célèbre du rock : idéal pour les déplacements sur le manche.',
      nextStep: 'Enchaîner le riff complet 4 fois à 80 BPM sans regarder la main gauche.',
      tags: ['rock', 'power chords', 'riff'],
      scrollSpeed: 14,
    },
    raw: `[Riff : enchaînement des power chords]
| G5 Bb5 | C5    |
| G5 Bb5 | Db5 C5 |
| G5 Bb5 | C5 Bb5 | G5 |
Une seule forme de power chord que tu déplaces : index sur la 5e corde, annulaire et auriculaire deux cases plus loin.

[Couplet]
| G5 | G5 | G5 F5 | G5 |
Le couplet reste sur Sol en croches régulières, palm muting léger.

[Refrain]
| C5 | Ab5 | G5 | G5 |
| C5 | Ab5 | G5 | G5 |

[Rythme et son]
Son crunch léger, pas trop de gain. Riff en attaques franches vers le bas, chaque accord bien détaché.

[Tempo]
Travail lent à 70 à 80 BPM. Tempo original : environ 112 BPM.`,
  },
  {
    versionId: 'precharge-tush-v1',
    reliability: 4,
    song: {
      id: 'precharge-tush',
      title: 'Tush',
      artist: 'ZZ Top',
      key: 'G',
      capo: 0,
      tuning: 'standard',
      originalTempo: null,
      workTempo: 90,
      difficulty: 2,
      chords: ['G5', 'C5', 'D5'],
      notes: 'Blues de 12 mesures en Sol avec le rythme « boogie » : la base de tout le blues rock.',
      nextStep: 'Tenir le boogie sur les 12 mesures sans perdre le balancement (shuffle).',
      tags: ['blues rock', 'shuffle', '12 mesures'],
      scrollSpeed: 12,
    },
    raw: `[Grille : blues de 12 mesures en Sol]
| G5 | G5 | G5 | G5 |
| C5 | C5 | G5 | G5 |
| D5 | C5 | G5 | G5 |
La grille tourne en boucle ; le solo se joue sur la même grille.

[Rythme boogie]
Sur chaque accord, alterne la quinte et la sixte sur les deux cordes graves : sur Sol, case 5 puis case 7 de la 5e corde avec la 6e corde à la case 3.
Si l'écart est trop grand, travaille-le d'abord plus haut sur le manche puis redescends.
Croches « ternaires » (shuffle) : long-court, long-court. Palm muting sur les basses.

[Pour improviser]
Gamme blues de Sol mineur en case 3 (position 1 de la pentatonique).

[Tempo]
Commence vers 80 à 90 BPM au métronome en shuffle, puis monte progressivement vers le tempo du disque.`,
  },
  {
    versionId: 'precharge-boulevard-v1',
    reliability: 4,
    song: {
      id: 'precharge-boulevard-of-broken-dreams',
      title: 'Boulevard of Broken Dreams',
      artist: 'Green Day',
      key: 'Fm',
      capo: 1,
      tuning: 'standard',
      originalTempo: 83,
      workTempo: 70,
      difficulty: 1,
      chords: ['Em', 'G', 'D', 'A', 'C'],
      notes: 'Capodastre en case 1, formes ouvertes simples. Parfait après What’s Up.',
      nextStep: 'Couplet et refrain enchaînés à 70 BPM avec le palm muting au couplet.',
      tags: ['rock', 'accords ouverts'],
      scrollSpeed: 12,
    },
    raw: `[Couplet]
| Em  G | D  A | Em  G | D  A |
Deux accords par mesure. Capodastre en case 1 (les formes restent Em, G, D, A).

[Refrain]
| C  G | D  Em | C  G | D  Em |

[Rythme]
Croches régulières vers le bas avec un palm muting léger au couplet ; refrain ouvert, aller-retour en croches.

[Tempo]
Travail à 65 à 70 BPM. Tempo original : environ 83 BPM.`,
  },
  {
    versionId: 'precharge-nothing-else-matters-v1',
    reliability: 3,
    song: {
      id: 'precharge-nothing-else-matters',
      title: 'Nothing Else Matters',
      artist: 'Metallica',
      key: 'Em',
      capo: 0,
      tuning: 'standard',
      originalTempo: 46,
      workTempo: 40,
      difficulty: 2,
      chords: ['Em', 'D', 'C', 'A'],
      notes: 'Ballade en 6/8, en arpèges. L’intro se joue sur les cordes à vide : idéale pour la main droite.',
      nextStep: 'Intro en arpèges sur les cordes à vide, régulière, à 40 BPM.',
      tags: ['ballade', 'arpèges', '6/8'],
      scrollSpeed: 10,
    },
    raw: `[Intro]
| Em | Em | Em | Em |
Arpège sur les cordes à vide : 6e corde, puis 3e, 2e, 1re, et retour. Laisse tout sonner.

[Couplet]
| Em | D | C | Em |
| Em | D | C | Em |

[Pré-refrain]
| C | A | D |
Certains relevés notent Am à la place de A : choisis à l'oreille.

[Refrain]
| C | A | D | C | A | D | C | A | Em |

[Rythme]
Mesure à 6/8 : compte 1 2 3 4 5 6, accent léger sur 1 et 4. Arpèges plutôt que grattés.

[Tempo]
Environ 46 BPM à la noire pointée (138 croches par minute). Travaille à 40 BPM.`,
  },
  {
    versionId: 'precharge-wind-of-change-v1',
    reliability: 3,
    song: {
      id: 'precharge-wind-of-change',
      title: 'Wind of Change',
      artist: 'Scorpions',
      key: 'C',
      capo: 0,
      tuning: 'standard',
      originalTempo: 76,
      workTempo: 66,
      difficulty: 1,
      chords: ['C', 'Dm', 'Am', 'G'],
      notes: 'Accords ouverts en Do, tempo calme : excellent pour les changements C ↔ Dm.',
      nextStep: 'Changement C ↔ Dm sans arrêt, 8 fois de suite à 66 BPM.',
      tags: ['ballade rock', 'accords ouverts'],
      scrollSpeed: 11,
    },
    raw: `[Couplet]
| C | Dm | C | Dm |
| Am | Dm | G | G |
Grille de couplet la plus courante dans les relevés : vérifie-la à l'oreille sur le disque.

[Refrain]
| C | G | Dm | G |
| C | G | Dm | G |

[Rythme]
Couplet en arpèges ou en grattage léger ; refrain plus appuyé, aller-retour en croches.

[Tempo]
Travail à 60 à 66 BPM. Tempo original : environ 76 BPM.`,
  },
  {
    versionId: 'precharge-numb-v1',
    reliability: 4,
    song: {
      id: 'precharge-numb',
      title: 'Numb',
      artist: 'Linkin Park',
      key: 'F#m',
      capo: 4,
      tuning: 'standard',
      originalTempo: 110,
      workTempo: 80,
      difficulty: 2,
      chords: ['Dm', 'Bb', 'F', 'C'],
      notes: 'Capodastre en case 4 : quatre formes simples qui tournent tout le morceau. Le Bb peut se jouer en power chord (Bb5) au début.',
      nextStep: 'Boucle Dm → Bb → F → C fluide à 80 BPM, Bb en power chord si besoin.',
      tags: ['rock', 'capodastre'],
      scrollSpeed: 13,
    },
    raw: `[Grille : couplet et refrain]
| Dm | Bb | F | C |
La même boucle de quatre accords tourne sur tout le morceau. Capodastre en case 4 (les formes sonnent F#m, D, A, E).

[Rythme]
Couplet en notes tenues ou croches légères ; refrain en croches appuyées vers le bas.

[Doigtés]
Dm xx0231, F en petit barré (xx3211), C x32010. Bb en barré x13331 ou en power chord x133xx pour commencer.

[Tempo]
Travail à 70 à 80 BPM. Tempo original : environ 110 BPM.`,
  },
  {
    versionId: 'precharge-nemo-v1',
    reliability: 4,
    song: {
      id: 'precharge-nemo',
      title: 'Nemo',
      artist: 'Nightwish',
      key: 'Dm',
      capo: 0,
      tuning: 'standard',
      originalTempo: 125,
      workTempo: 85,
      difficulty: 3,
      chords: ['Dm', 'Bb', 'C', 'Am', 'Gm'],
      notes: 'Grille en Ré mineur avec deux barrés (Bb, Gm). En power chords, c’est accessible tout de suite.',
      nextStep: 'Couplet complet en power chords à 85 BPM, puis remplacer Bb et Gm par les barrés.',
      tags: ['metal symphonique', 'barrés'],
      scrollSpeed: 14,
    },
    raw: `[Intro]
| Dm | Bb | C | C |

[Couplet]
| Dm | C | Bb | Am |
| Dm | C | Bb | Am |
| Dm | C | Bb | Am |
| Gm | Dm | Bb | C |

[Refrain]
| Dm | Am | Bb | C |
| Dm | Am | Bb | C |

[Pour commencer]
Toute la grille se joue aussi en power chords (D5, Bb5, C5, A5, G5) : même son rock, sans barré.

[Tempo]
Travail à 80 à 90 BPM. Tempo original : environ 125 BPM.`,
  },
  {
    versionId: 'precharge-sound-of-silence-v1',
    reliability: 3,
    song: {
      id: 'precharge-sound-of-silence',
      title: 'The Sound of Silence',
      artist: 'Disturbed',
      key: 'F#m',
      capo: 2,
      tuning: 'standard',
      originalTempo: 85,
      workTempo: 70,
      difficulty: 1,
      chords: ['Em', 'D', 'G', 'C'],
      notes: 'La reprise de Disturbed : capodastre en case 2, formes ouvertes. Arpèges au début, montée en puissance à la fin.',
      nextStep: 'Couplet complet en arpèges à 70 BPM, changement Em ↔ D propre.',
      tags: ['ballade', 'capodastre', 'arpèges'],
      scrollSpeed: 10,
    },
    raw: `[Couplet]
| Em | D  | Em | Em |
| G  | C  | G  | G  |
| C  | G  | C  | G  |
| Em | G  | D  | Em |
Capodastre en case 2 (les formes sonnent F#m, E, A, D).
Grille issue de la chanson d'origine, transposée dans la tonalité de la reprise : à confirmer à l'oreille.

[Rythme]
Début en arpèges lents, puis grattage de plus en plus appuyé à chaque couplet ; final très puissant en accords plaqués.

[Tempo]
Travail à 65 à 70 BPM. Tempo de la reprise : environ 85 BPM.`,
  },
  {
    versionId: 'precharge-snuff-v1',
    reliability: 4,
    song: {
      id: 'precharge-snuff',
      title: 'Snuff',
      artist: 'Slipknot',
      key: 'Am',
      capo: 0,
      tuning: 'standard',
      originalTempo: null,
      workTempo: 70,
      difficulty: 2,
      chords: ['Am', 'Em', 'F', 'G', 'E'],
      notes: 'Ballade de Slipknot. Le disque est accordé un ton et demi plus bas : ici en accordage standard, ça sonne plus aigu mais les formes sont identiques.',
      nextStep: 'Enchaîner Am → Em → F proprement à 70 BPM, F en Fmaj7 au début.',
      tags: ['ballade', 'arpèges', 'accords ouverts'],
      scrollSpeed: 10,
    },
    raw: `[Intro]
| Am | Em | F | F |

[Couplet A]
| Am | Em | F | Em  Am |

[Couplet B]
| F | G | Am | G |

[Fin de couplet]
| Am | Em | F | Em | Am | E | Am |

[Accordage]
Le morceau original est accordé 1,5 ton plus bas (Do# Fa# Si Mi Sol# Do#). Pour jouer avec le disque, désaccorde ou utilise un logiciel de transposition ; seul, l'accordage standard suffit.

[Rythme]
Arpèges lents sur chaque accord ; le F peut se jouer en Fmaj7 (xx3210) au début.`,
  },
];

export function packSongToSong(p: PackSong, now: string): Song {
  const { scrollSpeed, ...rest } = p.song;
  return {
    ...rest,
    status: 'a-apprendre',
    progress: 0,
    favorite: false,
    origin: 'precharge',
    practice: { transpose: 0, simplify: false, scrollSpeed },
    lastPracticedAt: null,
    createdAt: now,
    updatedAt: now,
  };
}
