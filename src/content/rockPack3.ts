import type { PackSong } from './rockPack';
import { PALM, song } from './rockPack2';

/**
 * Troisième pack, demandé par mat : Disturbed, Muse, Aerosmith, Imagine Dragons.
 * Fiabilité 4 : grille recoupée avec Hooktheory (ou deux relevés concordants).
 * Fiabilité 3 : un seul relevé communautaire, ou version simplifiée : à vérifier à l'oreille.
 */
export const ROCK_PACK_3_SEED_KEY = 'seed:rock-3';

export const ROCK_PACK_3: readonly PackSong[] = [
  // Disturbed
  song({
    title: 'Land of Confusion', artist: 'Disturbed (chanson de Genesis)', key: 'D#m', tuning: 'demi-ton-bas', orig: 116, work: 85, diff: 3, rel: 4,
    tags: ['metal', 'demi-ton'],
    notes: 'Formes jouées en accordage un demi-ton plus bas. Le couplet alterne accords mineurs et leurs septièmes.',
    next: 'Enchaîner le refrain complet sans perdre le tempo.',
    sections: [
      ['Couplet', '| Em7 Em | Em7 | Am7 Am | Am7 |', '| D7 | C | D7 | Em7 Em |'],
      ['Pré-refrain et refrain', '| D | Em | C | D Dsus4 |', '| Em | Am | C | D |', '| Em | Am | D Dsus4 | Em G |'],
      ['Fin du refrain', '| D | Em | C | Em |', '| C | Am | C | Am |'],
    ],
    rythme: `${PALM} Le refrain s’ouvre, sans palm muting.`,
  }),
  song({
    title: 'Hold On to Memories', artist: 'Disturbed', key: 'Bb', capo: 3, orig: null, work: 70, diff: 2, rel: 3,
    tags: ['ballade', 'capo', 'acoustique'],
    notes: 'Ballade acoustique. Relevé communautaire avec capo en case 3.',
    next: 'Jouer couplet et refrain en arpèges.',
    sections: [
      ['Intro', '| Cmaj7 | G | Cmaj7 | G |'],
      ['Couplet', '| Cmaj7 Cadd9 | G | Cmaj7 Cadd9 | G |'],
      ['Refrain', '| G | Em | D | G |', '| C | B7 | Em | D |', '| G | C | D | D |'],
      ['Pont', '| D | Em | B7 | C |', '| G | D | G D | Em B7 |', '| C | G | D | D |'],
    ],
    rythme: 'Arpèges son clair, grattage plus plein au refrain.',
  }),
  song({
    title: 'Inside the Fire', artist: 'Disturbed', key: 'Gm', capo: 3, orig: null, work: 80, diff: 2, rel: 3,
    tags: ['metal', 'capo', 'version simplifiée'],
    notes: 'Version simplifiée en accords ouverts avec capo en case 3 (l’original est en accordage grave). Le pont n’est pas inclus.',
    next: 'Jouer le refrain avec le passage par Bm.',
    sections: [
      ['Intro', '| Em | Am | Em | Am |'],
      ['Couplet', '| Em | Am | Bm | Am |'],
      ['Refrain', '| Em | Am | Em | Am |', '| Em | Am | Bm | Am |'],
    ],
    rythme: `${PALM}`,
  }),
  song({
    title: 'Stricken', artist: 'Disturbed', key: 'Am', orig: null, work: 80, diff: 2, rel: 3,
    tags: ['metal', 'version simplifiée'],
    notes: 'Version acoustique simplifiée d’après un relevé communautaire (l’original est en accordage grave et en riffs).',
    next: 'Enchaîner couplet et refrain.',
    sections: [
      ['Couplet', '| Am F | G | Am C | Am |', '| Am F | G | C | C |'],
      ['Refrain', '| Am F | C G | Am F | C G |', '| Am F | C G | Dm | F G | Am |'],
    ],
    rythme: 'Croches régulières.',
  }),
  // Muse
  song({
    title: 'Time Is Running Out', artist: 'Muse', key: 'Am', orig: 118, work: 85, diff: 3, rel: 4,
    tags: ['rock', 'barré'],
    notes: 'Le couplet passe par B (barré) et E7 : couleur typique de Muse.',
    next: 'Réussir Am, B, E7 au couplet sans hésiter.',
    sections: [
      ['Couplet', '| Am | B | E7 | F G |', '| Am | B | E7 | F G |'],
      ['Pré-refrain et refrain', '| F | G | Am | C |', '| F | G | Am | C |', '| F | G | Am | C |', '| F | G | Am | Am |'],
      ['Pont', '| Dm | Am | Dm | Am |', '| Dm | Am | E | E |'],
    ],
    rythme: 'Couplet retenu, refrain saturé en croches.',
  }),
  song({
    title: 'Plug In Baby', artist: 'Muse', key: 'D', orig: 136, work: 90, diff: 3, rel: 4,
    tags: ['rock', 'barré'],
    notes: 'Grilles relevées ; le riff d’intro (notes seules) n’est pas inclus. F# en barré, ou F#5.',
    next: 'Jouer couplet et refrain à 100 BPM.',
    sections: [
      ['Intro', '| D | F# | G | G |', '| D | F# | G | G |'],
      ['Couplet', '| G | D | F# | F# |', '| G | D | F# | F# |', '| G | D |'],
      ['Refrain', '| G | Bm | F#m | G |', '| Bm | F# | G | Bm |', '| F#m | G | D | D |'],
    ],
    rythme: 'Croches saturées, son épais.',
  }),
  song({
    title: 'Unintended', artist: 'Muse', key: 'Em', orig: 70, work: 60, diff: 2, rel: 4,
    tags: ['ballade', 'arpèges'],
    notes: 'Grille du refrain relevée. Ballade en arpèges.',
    next: 'Jouer le refrain en arpèges réguliers.',
    sections: [['Refrain', '| E | Am | D | G |', '| C | B7 | E | E |']],
    rythme: 'Arpèges son clair.',
  }),
  song({
    title: 'Knights of Cydonia', artist: 'Muse', key: 'Em', orig: 137, work: 90, diff: 3, rel: 3,
    tags: ['rock', 'galop'],
    notes: 'Seuls le pont et la partie instrumentale sont inclus ; l’intro est trop chargée pour une fiche simple.',
    next: 'Jouer la partie instrumentale en rythme de galop.',
    sections: [
      ['Pont', '| Em | Bm | A | Em |'],
      ['Instrumental', '| Em | Bm | A | A |', '| Em | Bm | A | A |', '| Em |'],
    ],
    rythme: 'Rythme de galop (une croche, deux doubles croches), palm muting.',
  }),
  song({
    title: 'Starlight', artist: 'Muse', key: 'B', capo: 4, orig: null, work: 90, diff: 2, rel: 3,
    tags: ['rock', 'capo'],
    notes: 'Avec le capo en case 4 : G, Am, Em, C. Seuls l’intro et le couplet sont relevés.',
    next: 'Jouer le couplet en croches régulières.',
    sections: [
      ['Intro et couplet', '| G | Am | Em | C |', '| G | Am | Em | C |'],
    ],
    rythme: 'Croches régulières, accents sur 2 et 4.',
  }),
  song({
    title: 'Uprising', artist: 'Muse', key: 'Dm', orig: null, work: 90, diff: 3, rel: 3,
    tags: ['rock', 'barré'],
    notes: 'Relevé communautaire. Bb et Gm en barré ou en power chords.',
    next: 'Jouer le refrain en coupant net chaque accord.',
    sections: [
      ['Intro', '| Dm | Bb | A | G F |'],
      ['Couplet', '| Dm | G | F | A Gm |'],
      ['Refrain', '| Dm | Bb | A | Gm F |'],
    ],
    rythme: 'Rythme lourd et martelé.',
  }),
  song({
    title: 'Feeling Good', artist: 'Muse (chanson de Nina Simone)', key: 'Gm', capo: 3, orig: null, work: 60, diff: 3, rel: 3,
    tags: ['rock', 'capo'],
    notes: 'Avec le capo en case 3, Gm devient Em. B7 remplace l’accord D (basses descendantes simplifiées).',
    next: 'Jouer la grille du couplet lentement, avec la basse descendante si possible.',
    sections: [
      ['Couplet', '| Em | D | C | B7 |', '| Em | D | C | B7 |'],
      ['Pré-refrain', '| Bm | Am | Em | B7 |'],
    ],
    rythme: 'Accords tenus et lents au début, plus lourds ensuite.',
  }),
  // Aerosmith
  song({
    title: 'Crazy', artist: 'Aerosmith', key: 'A', orig: 54, work: 48, diff: 3, rel: 4,
    tags: ['hard rock', 'ballade', '6/8'],
    notes: 'Ballade en 6/8. Le refrain passe par Dm, Bm et C# (barré).',
    next: 'Jouer couplet et pré-refrain.',
    sections: [
      ['Couplet', '| A | D | F#m | D |', '| A | D | F#m | D |'],
      ['Pré-refrain', '| E | F#m | G | D |', '| E | F#m | G | D | E |'],
      ['Refrain', '| A | F#m | D | Dm |', '| A | F#m | D | E |', '| A | F#m | D | Dm |', '| Bm | E | C# | F#m |', '| E | D | Dm |'],
    ],
    rythme: 'Mesure à 6/8 : deux temps de trois croches.',
  }),
  song({
    title: 'Cryin’', artist: 'Aerosmith', key: 'A', orig: 71, work: 60, diff: 3, rel: 4,
    tags: ['hard rock', '6/8'],
    notes: 'En 6/8. Le pont passe en Sol mineur avec des power chords.',
    next: 'Jouer le refrain complet en 6/8.',
    sections: [
      ['Couplet', '| A | E | F#m | C#m | D |', '| A | E | A | E |', '| F#m | C# | D | A | E |'],
      ['Pré-refrain', '| G | D | G | D |', '| C | G | D |'],
      ['Refrain', '| A | E | F#m |', '| D | A | E | D | A | E |', '| C#m | D | A | E |', '| D | Bb5 | C5 | F5 |'],
      ['Pont', '| Gm | Bb5 | C5 | F5 |', '| Gm | Bb5 | C5 | F5 |'],
    ],
    rythme: 'Mesure à 6/8, son crunch.',
  }),
  song({
    title: 'Sweet Emotion', artist: 'Aerosmith', key: 'A', orig: 99, work: 75, diff: 2, rel: 3,
    tags: ['hard rock'],
    notes: 'Grilles relevées, simplifiées (D/A joué en D). Le célèbre riff de basse d’intro n’est pas inclus.',
    next: 'Jouer le refrain A7, D en boucle.',
    sections: [
      ['Couplet', '| A D | A D | A D | C A |', '| E F#m | G | A |'],
      ['Refrain', '| A7 | D | A7 | D | A7 |'],
    ],
    rythme: 'Croches en groove, accents sur 2 et 4.',
  }),
  song({
    title: 'I Don’t Want to Miss a Thing', artist: 'Aerosmith', key: 'D', capo: 1, orig: null, work: 60, diff: 3, rel: 3,
    tags: ['ballade', 'capo'],
    notes: 'Seuls l’intro et le couplet sont relevés (un seul relevé communautaire). Capo en case 1.',
    next: 'Jouer le couplet en arpèges.',
    sections: [
      ['Intro', '| D | A | G | G |'],
      ['Couplet', '| A | D | A | Bm |', '| G | D | Em | D |', '| A | B |'],
    ],
    rythme: 'Arpèges son clair.',
  }),
  song({
    title: 'Angel', artist: 'Aerosmith', key: 'A', orig: null, work: 70, diff: 3, rel: 3,
    tags: ['ballade'],
    notes: 'Deux relevés concordants (un en Mi, un en La). Version en La ici ; ajoute un capo à ton goût pour coller à ta voix.',
    next: 'Jouer l’intro et le refrain.',
    sections: [
      ['Intro', '| A | E D | F#m | E D |', '| Dsus4 | D |'],
      ['Couplet', '| A | D Dsus4 | D | A |', '| F#m | C#m | D | E |', '| F#m | D | E | F#m |', '| D | A | E | E |'],
      ['Refrain', '| E | A | E D | E F#m |', '| E D | E A | E D | E F#m |'],
    ],
    rythme: 'Arpèges au couplet, grattage au refrain.',
  }),
  // Imagine Dragons
  song({
    title: 'Demons', artist: 'Imagine Dragons', key: 'Eb', capo: 1, orig: 90, work: 70, diff: 2, rel: 4,
    tags: ['pop rock', 'capo'],
    notes: 'Avec le capo en case 1 : D, A, Bm, G pour tout le morceau.',
    next: 'Jouer la grille en doubles croches légères.',
    sections: [
      ['Couplet', '| D | Asus4 | Bm | G |', '| D | Asus4 | Bm | G |'],
      ['Pré-refrain et refrain', '| D | A | Bm | G |', '| D | A | Bm | G |'],
    ],
    rythme: 'Bas, bas-haut, haut-bas-haut.',
  }),
  song({
    title: 'Radioactive', artist: 'Imagine Dragons', key: 'Bm', orig: 136, work: 90, diff: 3, rel: 4,
    tags: ['pop rock', 'power chords'],
    notes: 'Couplet en power chords, refrain en accords.',
    next: 'Jouer couplet et refrain à 100 BPM.',
    sections: [
      ['Intro', '| Bm | D | A | Bm |'],
      ['Couplet', '| B5 | D5 | A5 | E5 |', '| B5 | D5 | A5 | E5 |'],
      ['Refrain', '| Bm | Dsus2 | A | E |', '| Bm | Dsus2 | A | E |'],
    ],
    rythme: 'Notes tenues et lourdes, accents marqués.',
  }),
  song({
    title: 'Believer', artist: 'Imagine Dragons', key: 'Bbm', capo: 1, orig: 125, work: 85, diff: 2, rel: 3,
    tags: ['pop rock', 'capo'],
    notes: 'Avec le capo en case 1 : Am, F. E remplace l’accord diminué du relevé (même fonction, plus simple).',
    next: 'Jouer la grille en coups secs et marqués.',
    sections: [
      ['Couplet et pré-refrain', '| Am | F | E | E |', '| Am | F | E | E |'],
      ['Refrain', '| Am | F | E | E |', '| Am | F | E | Am |'],
      ['Pont', '| F | G | Am | Am |'],
    ],
    rythme: 'Coups secs, silences nets.',
  }),
  song({
    title: 'It’s Time', artist: 'Imagine Dragons', key: 'D', orig: 105, work: 80, diff: 2, rel: 4,
    tags: ['pop rock', 'accords ouverts'],
    notes: 'Accords ouverts, idéal pour enchaîner D, Dsus2 et Asus4.',
    next: 'Jouer couplet et refrain sans regarder.',
    sections: [
      ['Couplet', '| D | Dsus2 | Bm | G |', '| D | Dsus2 | Bm | G |'],
      ['Pré-refrain et refrain', '| D | Asus4 | Bm | G |', '| D | Bm | Em | G |'],
    ],
    rythme: 'Doubles croches légères.',
  }),
  song({
    title: 'Bones', artist: 'Imagine Dragons', key: 'Bbm', capo: 1, orig: 114, work: 85, diff: 2, rel: 4,
    tags: ['pop rock', 'capo'],
    notes: 'Avec le capo en case 1 : Am, E, G, D.',
    next: 'Jouer la grille à 95 BPM.',
    sections: [
      ['Couplet et refrain', '| Am | E | G | D |', '| Am | E | G | D |'],
      ['Pré-refrain', '| Am | E | G | G |', '| Am | E | G | G |'],
    ],
    rythme: 'Croches régulières.',
  }),
  song({
    title: 'Natural', artist: 'Imagine Dragons', key: 'Dm', orig: null, work: 80, diff: 1, rel: 3,
    tags: ['pop rock', 'débutant'],
    notes: 'Version à deux accords, d’après une leçon publique.',
    next: 'Jouer Dm et A7 en boucle avec un rythme régulier.',
    sections: [['Grille (tout le morceau)', '| Dm | Dm | A7 | A7 |']],
    rythme: 'Croches puissantes.',
  }),
  song({
    title: 'Whatever It Takes', artist: 'Imagine Dragons', key: 'Bbm', capo: 1, orig: null, work: 80, diff: 2, rel: 3,
    tags: ['pop rock', 'capo'],
    notes: 'Relevé communautaire avec capo en case 1.',
    next: 'Jouer le refrain avec les arrêts nets.',
    sections: [
      ['Couplet', '| Am | C | F | F |'],
      ['Refrain', '| Am | C | F | G |'],
    ],
    rythme: 'Coups secs avec arrêts nets en fin de phrase.',
  }),
  song({
    title: 'On Top of the World', artist: 'Imagine Dragons', key: 'D', orig: null, work: 90, diff: 2, rel: 3,
    tags: ['pop rock', 'accords ouverts'],
    notes: 'Relevé communautaire, accords ouverts.',
    next: 'Enchaîner couplet et refrain.',
    sections: [
      ['Couplet', '| D | A | Bm | G |', '| Em | A |'],
      ['Refrain', '| G | D | A | Em |', '| G | D | A | Em | D |'],
    ],
    rythme: 'Grattage enjoué, bas-haut.',
  }),
  song({
    title: 'Bad Liar', artist: 'Imagine Dragons', key: 'Eb', capo: 3, orig: 89, work: 70, diff: 2, rel: 3,
    tags: ['pop rock', 'capo'],
    notes: 'Avec le capo en case 3 : C, Am, F, G.',
    next: 'Jouer couplet et pré-refrain.',
    sections: [
      ['Couplet', '| C | Am | F | G |'],
      ['Pré-refrain', '| Am | F | C | G |'],
      ['Pont', '| F | G | Em | Am |', '| G | F | G |'],
    ],
    rythme: 'Arpèges ou grattage doux.',
  }),
];
