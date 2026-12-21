/** Exercices d'échauffement et de technique, pensés pour la guitare électrique en son clair. */

export type ExerciseCategory = 'echauffement' | 'main-gauche' | 'main-droite' | 'rythme' | 'electrique' | 'expressivite';

export const EXERCISE_CATEGORIES: { id: ExerciseCategory; label: string }[] = [
  { id: 'echauffement', label: 'Échauffement' },
  { id: 'main-gauche', label: 'Main gauche' },
  { id: 'main-droite', label: 'Main droite' },
  { id: 'rythme', label: 'Rythme' },
  { id: 'electrique', label: 'Électrique' },
  { id: 'expressivite', label: 'Expressivité' },
];

export interface Exercise {
  id: string;
  title: string;
  category: ExerciseCategory;
  durationMin: number;
  /** Tempo de départ et tempo cible, en battements par minute. null : exercice sans métronome. */
  startTempo: number | null;
  targetTempo: number | null;
  /** Notes par battement : 1 noires, 2 croches, 4 doubles croches. */
  subdivision: 1 | 2 | 3 | 4;
  why: string;
  instructions: string[];
  vigilance: string[];
  criterion: string;
  tab: string | null;
  chordIds?: string[];
}

export const EXERCISES: readonly Exercise[] = [
  {
    id: 'mobilite',
    title: 'Mobilité des mains et des doigts',
    category: 'echauffement',
    durationMin: 2,
    startTempo: null,
    targetTempo: null,
    subdivision: 1,
    why: 'Des mains chaudes et détendues se blessent moins et progressent plus vite. Deux minutes suffisent.',
    instructions: [
      'Secoue doucement les mains, poignets souples, pendant 15 secondes.',
      'Ouvre grand chaque main puis ferme-la en poing souple, 10 fois.',
      'Touche le bout du pouce avec chaque doigt, aller et retour, 5 fois par main.',
      'Fais 10 petits cercles avec chaque poignet, dans les deux sens.',
      'Guitare en main : pose et soulève chaque doigt sur la case 5 de la 3e corde, sans appuyer fort.',
    ],
    vigilance: ['Aucun étirement ne doit faire mal : tu cherches la chaleur, pas l’amplitude.', 'Épaules basses, respiration lente.'],
    criterion: 'Les doigts bougent librement et les mains sont tièdes, sans aucune douleur.',
    tab: null,
  },
  {
    id: 'chromatique-1234',
    title: 'Chromatique 1-2-3-4',
    category: 'echauffement',
    durationMin: 3,
    startTempo: 60,
    targetTempo: 100,
    subdivision: 2,
    why: 'Un doigt par case : c’est la base de la précision de la main gauche et de la synchronisation des deux mains.',
    instructions: [
      'Index case 1, majeur case 2, annulaire case 3, auriculaire case 4, sur chaque corde de la 6e à la 1re.',
      'Médiator en alternance stricte : bas, haut, bas, haut.',
      'Redescends par le même chemin, de la 1re corde à la 6e, en jouant 4-3-2-1.',
      'Deux notes par clic du métronome.',
    ],
    vigilance: [
      'Garde les doigts près des cordes même quand ils ne jouent pas.',
      'Pouce derrière le manche, à peu près en face du majeur, pas crispé.',
      'Les cordes qui ne jouent pas restent muettes : l’index et la paume droite les effleurent.',
    ],
    criterion: 'Deux montées et descentes complètes sans note étouffée, sans bruit parasite et calées sur le clic.',
    tab: `e|---------------------------1-2-3-4-|
B|----------------------1-2-3-4------|
G|-----------------1-2-3-4-----------|
D|------------1-2-3-4----------------|
A|-------1-2-3-4---------------------|
E|-1-2-3-4---------------------------|`,
  },
  {
    id: 'araignee',
    title: 'L’araignée',
    category: 'main-gauche',
    durationMin: 3,
    startTempo: 50,
    targetTempo: 90,
    subdivision: 2,
    why: 'Les doigts bougent par paires sur deux cordes : ça construit l’indépendance des doigts mieux que le chromatique.',
    instructions: [
      'Index case 5 sur la 6e corde, puis majeur case 6 sur la 5e corde.',
      'Annulaire case 7 sur la 6e corde, puis auriculaire case 8 sur la 5e corde.',
      'Recommence le motif une corde plus haut, jusqu’aux cordes 2 et 1, puis redescends.',
      'Chaque doigt reste posé jusqu’à ce qu’il doive bouger.',
    ],
    vigilance: ['Ne force pas : si l’auriculaire fatigue, fais une pause de 10 secondes.', 'Poignet droit, pas cassé vers l’intérieur.'],
    criterion: 'Un aller-retour complet propre au tempo de départ, en gardant les doigts posés.',
    tab: `B|-------------------6---8-|
G|---------------5---7-----|
D|-----------6---8---------|
A|-------6---8-------------|
E|---5---7-----------------|
  (puis le même motif décalé sur chaque paire de cordes)`,
  },
  {
    id: 'alternate-picking',
    title: 'Alternate picking sur une corde',
    category: 'main-droite',
    durationMin: 3,
    startTempo: 60,
    targetTempo: 120,
    subdivision: 2,
    why: 'L’aller-retour régulier du médiator donne la vitesse sans effort. Mal installé au début, il est long à corriger.',
    instructions: [
      'Sur la 3e corde, case 5 : 4 notes bas-haut-bas-haut par temps de 2 clics.',
      'Change de note toutes les 4 attaques : cases 5, 7, 8, 7.',
      'Le mouvement vient du poignet, pas du coude ; amplitude minuscule.',
      'Quand c’est propre 3 fois de suite, monte de 4 BPM.',
    ],
    vigilance: ['Médiator tenu entre pouce et côté de l’index, 2 à 3 mm qui dépassent.', 'Avant-bras posé sur la caisse, épaule relâchée.'],
    criterion: 'Toutes les notes au même volume, sens d’attaque strictement alterné, 1 minute sans faute au tempo du jour.',
    tab: `G|-5-5-5-5-7-7-7-7-8-8-8-8-7-7-7-7-|
   B H B H B H B H B H B H B H B H   (B = bas, H = haut)`,
  },
  {
    id: 'controle-bruit',
    title: 'Contrôle du bruit à deux mains',
    category: 'electrique',
    durationMin: 3,
    startTempo: 60,
    targetTempo: 90,
    subdivision: 1,
    why: 'En électrique, tout ce qui vibre est amplifié. Faire taire les cordes inutiles est la moitié du son propre.',
    instructions: [
      'Joue une note, puis arrête-la nette sur le temps suivant en relâchant la pression du doigt sans le décoller.',
      'Côté main droite, la paume se pose sur les cordes graves que tu ne joues pas.',
      'Côté main gauche, le bout de l’index qui dépasse et le dessous des doigts touchent légèrement les cordes aiguës voisines.',
      'Augmente un peu le gain : si ça siffle ou ronfle entre les notes, cherche quelle corde vibre et étouffe-la.',
    ],
    vigilance: ['Effleurer, pas appuyer : une corde effleurée se tait, une corde appuyée sonne.', 'Les notes jouées doivent rester claires.'],
    criterion: 'Entre deux notes, silence complet même avec un peu de gain.',
    tab: `e|-------------------------------|
B|-------------------8---x---8---|
G|-----------7---x---------------|
D|---7---x-----------------------|
A|-------------------------------|
E|-------------------------------|
  x = note arrêtée net, silence complet`,
  },
  {
    id: 'palm-muting',
    title: 'Palm muting',
    category: 'electrique',
    durationMin: 3,
    startTempo: 70,
    targetTempo: 110,
    subdivision: 2,
    why: 'Le tranchant de la main droite posé près du chevalet donne le son « chug » serré des rythmiques rock.',
    instructions: [
      'Pose le tranchant de la paume droite sur les cordes, juste devant le chevalet.',
      'Joue des croches en coups vers le bas sur la 6e corde à vide.',
      'Déplace la main de quelques millimètres : trop près du chevalet le son est ouvert, trop loin il est étouffé sans note.',
      'Alterne 4 croches étouffées et 4 croches ouvertes.',
    ],
    vigilance: ['La main repose sans appuyer : seul son poids compte.', 'Le poignet reste souple pour enchaîner les coups.'],
    criterion: 'Différence nette et régulière entre notes étouffées et ouvertes, hauteur de note toujours audible.',
    tab: `   P.M.----------|          P.M.----------|
E|-0-0-0-0-0-0-0-0-|-0-0-0-0-0-0-0-0-|-0-0-0-0-0-0-0-0-|
                      (ouvert)`,
  },
  {
    id: 'power-chords',
    title: 'Enchaîner les power chords',
    category: 'electrique',
    durationMin: 3,
    startTempo: 70,
    targetTempo: 120,
    subdivision: 2,
    why: 'Deux notes, une forme qui se déplace partout : la base du rock. Le son reste propre même avec de la saturation.',
    instructions: [
      'Forme : index sur la fondamentale, annulaire deux cases plus haut sur la corde suivante.',
      'Enchaîne E5, G5, A5 (case 5) sur la 6e corde, puis C5 et B5 sur la 5e corde, 4 croches chacun.',
      'Relâche la pression pendant le déplacement pour couper le son, puis réappuie à l’arrivée.',
    ],
    vigilance: ['Le bout de l’index étouffe les cordes en dessous, le dessous des doigts celles au-dessus.', 'Le pouce glisse avec la main, il ne reste pas bloqué.'],
    criterion: 'Chaque changement arrive à l’heure, sans glissando parasite ni corde en trop.',
    tab: `D|-------------------------5-5-5-5-4-4-4-4-|
A|-2-2-2-2-5-5-5-5-7-7-7-7-3-3-3-3-2-2-2-2-|
E|-0-0-0-0-3-3-3-3-5-5-5-5-----------------|
   E5      G5      A5      C5      B5`,
    chordIds: ['E5', 'G5', 'C5', 'B5'],
  },
  {
    id: 'changements-accords',
    title: 'Changements d’accords d’une minute',
    category: 'main-gauche',
    durationMin: 2,
    startTempo: 50,
    targetTempo: 80,
    subdivision: 1,
    why: 'C’est le changement qui fait tomber un morceau, pas l’accord. Compter les changements propres en une minute mesure le progrès.',
    instructions: [
      'Choisis deux accords : A et D pour commencer, puis D et Bm7, puis Bm7 et A.',
      'Un accord par clic : gratte une fois, change, gratte une fois.',
      'Avant de bouger, regarde le doigt qui reste ou glisse : c’est ton point d’appui.',
      'Note le nombre de changements propres en une minute.',
    ],
    vigilance: ['Tous les doigts bougent ensemble, en bloc, au lieu de se poser un par un.', 'Pas de pression excessive : juste assez pour que ça sonne.'],
    criterion: 'Toutes les cordes de l’accord sonnent à chaque arrivée, sans arrêt du tempo.',
    tab: null,
    chordIds: ['A', 'D', 'Bm7'],
  },
  {
    id: 'rythme-whatsup',
    title: 'Rythme ↓ ↓↑ ↑↓↑',
    category: 'rythme',
    durationMin: 3,
    startTempo: 60,
    targetTempo: 80,
    subdivision: 2,
    why: 'C’est le rythme de « What’s Up ». La main droite ne s’arrête jamais : elle balaie en croches, et touche ou non les cordes.',
    instructions: [
      'Compte « 1 et 2 et 3 et 4 et ». La main descend sur les chiffres et monte sur les « et », tout le temps.',
      'Touche les cordes sur : 1 (bas), 2 (bas), 2-et (haut), 3-et (haut), 4 (bas), 4-et (haut).',
      'Sur 3, la main descend dans le vide sans toucher.',
      'D’abord cordes étouffées par la main gauche, puis sur l’accord de La.',
    ],
    vigilance: ['Le mouvement de balancier ne s’arrête pas, même sur les coups dans le vide.', 'Poignet souple, comme pour secouer de l’eau.'],
    criterion: 'Huit mesures d’affilée sans casser le balancier, calées sur le clic.',
    tab: `Temps :  1    et   2    et   3    et   4    et
Main  :  ↓    (↑)  ↓    ↑    (↓)  ↑    ↓    ↑
Joué  :  ↓         ↓    ↑         ↑    ↓    ↑
         (entre parenthèses : la main passe sans toucher)`,
    chordIds: ['A'],
  },
  {
    id: 'hammer-pull',
    title: 'Hammer-on et pull-off',
    category: 'expressivite',
    durationMin: 3,
    startTempo: 60,
    targetTempo: 90,
    subdivision: 2,
    why: 'Faire sonner une note avec la main gauche seule donne du liant au jeu et soulage la main droite.',
    instructions: [
      'Hammer-on : joue la case 5 de la 3e corde, puis frappe la case 7 avec l’annulaire, sans regratter.',
      'Pull-off : depuis la case 7, tire légèrement la corde vers le bas en lâchant, la case 5 reste appuyée.',
      'Enchaîne 5h7p5 en boucle sur la 3e corde, puis sur la 2e.',
    ],
    vigilance: ['Le hammer-on se fait du bout du doigt, juste derrière la frette.', 'Le pull-off accroche la corde : il ne se contente pas de lever le doigt.'],
    criterion: 'Les trois notes ont un volume proche ; aucune corde voisine ne sonne.',
    tab: `B|-----------------5h7p5---5h7p5---|
G|-5h7p5---5h7p5-------------------|`,
  },
  {
    id: 'slides',
    title: 'Slides',
    category: 'expressivite',
    durationMin: 2,
    startTempo: 60,
    targetTempo: 80,
    subdivision: 1,
    why: 'Glisser d’une note à l’autre donne une couleur vocale et permet de changer de position sans coupure.',
    instructions: [
      'Joue la case 5 de la 3e corde, glisse jusqu’à la case 7 sans relâcher la pression ni regratter.',
      'Redescends de 7 à 5 de la même façon.',
      'Ensuite, glisse de 7 à 9 sur la 2e corde.',
    ],
    vigilance: ['Pression constante pendant le glissé : trop léger, la note meurt ; trop fort, ça freine.', 'Arrive pile sur la case visée, pas au-delà.'],
    criterion: 'La note d’arrivée sonne juste et tenue, sans regratter.',
    tab: `B|-------------7/9-9\\7---|
G|-5/7-7\\5---------------|`,
  },
  {
    id: 'penta-box1',
    title: 'Pentatonique mineure de La, position 1',
    category: 'main-gauche',
    durationMin: 4,
    startTempo: 60,
    targetTempo: 100,
    subdivision: 2,
    why: 'La gamme de presque tous les solos rock et blues. Une seule boîte, cinq notes, et tu peux déjà improviser sur un blues en La.',
    instructions: [
      'Monte de la 6e corde à la 1re : cases 5-8, 5-7, 5-7, 5-7, 5-8, 5-8.',
      'Index sur la case 5, annulaire sur 7, auriculaire sur 8.',
      'Alternate picking strict, puis redescends.',
      'Les notes La (fondamentale) sont sur la 6e corde case 5, la 4e case 7 et la 1re case 5.',
    ],
    vigilance: ['Un doigt par case : ne déplace pas la main.', 'Arrête chaque corde quand tu passes à la suivante.'],
    criterion: 'Montée et descente complètes au tempo, sans pause entre les cordes.',
    tab: `e|-----------------------------5-8-|
B|-------------------------5-8-----|
G|---------------------5-7---------|
D|-----------------5-7-------------|
A|-------------5-7-----------------|
E|-5-8-----------------------------|`,
  },
  {
    id: 'bends',
    title: 'Bends contrôlés à l’accordeur',
    category: 'expressivite',
    durationMin: 3,
    startTempo: null,
    targetTempo: null,
    subdivision: 1,
    why: 'Un bend faux s’entend tout de suite. Viser une note précise, c’est ce qui rend un solo chantant.',
    instructions: [
      'Joue la case 9 de la 3e corde et écoute la note cible (Mi).',
      'Joue la case 7, puis pousse la corde vers le haut avec l’annulaire, aidé de l’index et du majeur derrière lui.',
      'Monte jusqu’à entendre la même note que la case 9. Vérifie avec l’accordeur dès qu’il sera disponible.',
      'Commence par des demi-tons (cible : case 8), puis des tons entiers.',
    ],
    vigilance: ['La force vient de la rotation du poignet, pas des doigts seuls.', 'Plusieurs doigts poussent ensemble.', 'Les cordes de nylon d’une guitare classique ne sont pas faites pour ça : électrique uniquement.'],
    criterion: 'Le bend atteint la note cible et y reste stable deux secondes.',
    tab: `G|-9---7b9---7b9r7---|
   cible  bend  bend et relâche
   (b = bend, r = relâché)`,
  },
  {
    id: 'vibrato',
    title: 'Vibrato',
    category: 'expressivite',
    durationMin: 2,
    startTempo: 60,
    targetTempo: 60,
    subdivision: 2,
    why: 'Le vibrato est la signature d’un guitariste : il donne vie à une note tenue.',
    instructions: [
      'Joue la case 8 de la 2e corde avec l’annulaire.',
      'Fais de petits bends rapides et réguliers, aller-retour, deux par clic.',
      'Pouce accroché au-dessus du manche, mouvement de rotation du poignet.',
    ],
    vigilance: ['Régularité avant amplitude.', 'La note revient toujours à sa hauteur de départ.'],
    criterion: 'Vibrato régulier, calé sur le clic, pendant 4 temps.',
    tab: `B|-8~~~~~~~~-|`,
  },
  {
    id: 'sauts-cordes',
    title: 'Sauts de cordes',
    category: 'main-droite',
    durationMin: 3,
    startTempo: 60,
    targetTempo: 100,
    subdivision: 2,
    why: 'Viser une corde non voisine sans en toucher d’autre : précision de la main droite indispensable aux arpèges et aux riffs.',
    instructions: [
      'Alterne la 6e corde à vide et la 4e corde case 2 (un Mi aigu), en croches.',
      'Puis 5e corde à vide et 3e corde case 2.',
      'Puis 4e à vide et 2e case 3.',
    ],
    vigilance: ['La corde sautée ne doit pas sonner.', 'Mouvement compact : le médiator ne s’envole pas loin des cordes.'],
    criterion: 'Aucune corde parasite pendant une minute au tempo du jour.',
    tab: `B|-------------------0-3-0-3-|
G|-----------0-2-0-2---------|
D|---2---2-------------0---0-|
A|-----------0---0-----------|
E|-0---0---------------------|`,
  },
  {
    id: 'arpeges',
    title: 'Arpèges lents A, D, Bm7',
    category: 'main-droite',
    durationMin: 3,
    startTempo: 60,
    targetTempo: 90,
    subdivision: 2,
    why: 'Jouer l’accord corde par corde révèle toute corde étouffée. C’est aussi le geste du contrôle d’accord au micro.',
    instructions: [
      'Forme l’accord, puis joue chaque corde de la plus grave à la plus aiguë, une par croche.',
      'Écoute chaque note : si l’une est sourde, ajuste le doigt fautif avant de continuer.',
      'Laisse toutes les cordes sonner ensemble à la fin.',
    ],
    vigilance: ['Doigts bien cambrés pour ne pas toucher les cordes voisines.', 'Ne joue pas les cordes marquées x.'],
    criterion: 'Chaque corde de l’accord sonne clairement, sur les trois accords.',
    tab: `e|---------0-----------2-----------2---|
B|-------2-----------3-----------0-----|
G|-----2-----------2-----------2-------|
D|---2-----------0-----------0---------|
A|-0-------------------------2---------|
E|-------------------------------------|
   A           D           Bm7`,
    chordIds: ['A', 'D', 'Bm7'],
  },
  {
    id: 'barre',
    title: 'Construire le barré',
    category: 'main-gauche',
    durationMin: 3,
    startTempo: null,
    targetTempo: null,
    subdivision: 1,
    why: 'Le barré (F, Bm) fait peur à tout le monde. Il s’installe par étapes, avec peu de force et beaucoup de placement.',
    instructions: [
      'Index seul couché sur la case 2, toutes les cordes : joue-les une par une et repère les sourdes.',
      'Fais rouler légèrement l’index sur son côté osseux et rapproche-le de la frette.',
      'Ajoute les autres doigts du Bm : annulaire et auriculaire case 4, majeur case 3.',
      'Relâche complètement entre deux essais : 5 secondes de pression, 5 secondes de repos.',
    ],
    vigilance: ['Ne serre pas plus fort : rapproche plutôt l’index de la frette et tire légèrement le bras vers toi.', 'Arrête si une douleur apparaît dans le poignet ou le pouce.'],
    criterion: 'Les 5 cordes du Bm sonnent en arpège lent, une fois sur deux au moins.',
    tab: null,
    chordIds: ['Bm', 'F-petit', 'F'],
  },
  {
    id: 'coups-bas',
    title: 'Croches en coups vers le bas',
    category: 'rythme',
    durationMin: 3,
    startTempo: 80,
    targetTempo: 140,
    subdivision: 2,
    why: 'Huit coups vers le bas par mesure sur des power chords : l’énergie du punk et du rock, et une main droite d’une régularité absolue.',
    instructions: [
      'Power chord E5, 8 croches par mesure, uniquement des coups vers le bas.',
      'Change d’accord toutes les 2 mesures : E5, G5, A5, E5.',
      'Ajoute un léger palm muting.',
    ],
    vigilance: ['Remonte la main sans toucher les cordes, en suivant un petit ovale.', 'Si l’avant-bras chauffe, baisse le tempo plutôt que de crisper.'],
    criterion: 'Huit mesures régulières sans accélérer ni ralentir.',
    tab: `A|-2-2-2-2-2-2-2-2-|-5-5-5-5-5-5-5-5-|
E|-0-0-0-0-0-0-0-0-|-3-3-3-3-3-3-3-3-|
   ↓ ↓ ↓ ↓ ↓ ↓ ↓ ↓`,
    chordIds: ['E5', 'G5', 'A5'],
  },
];

export function getExercise(id: string): Exercise | undefined {
  return EXERCISES.find((e) => e.id === id);
}
