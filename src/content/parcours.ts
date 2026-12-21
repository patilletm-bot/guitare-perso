/**
 * Parcours grand débutant en guitare électrique : 10 jalons, tous ouverts dès le départ.
 * L'ordre est une recommandation ; un jalon se valide par un test court, pas par le temps passé.
 */

export type LessonVisual =
  | { kind: 'chords'; chordIds: string[] }
  | { kind: 'tab'; text: string }
  | { kind: 'scale'; root: number; scaleId: string };

export interface Lesson {
  id: string;
  title: string;
  objective: string;
  why: string;
  steps: string[];
  visual: LessonVisual | null;
  vigilance: string[];
  criterion: string;
  exerciseIds: string[];
  song?: string;
}

export interface Milestone {
  id: string;
  number: number;
  title: string;
  summary: string;
  lessons: Lesson[];
  /** Test court : chaque point doit être réussi pour valider le jalon. */
  test: string[];
}

export const MILESTONES: readonly Milestone[] = [
  {
    id: 'j1', number: 1, title: 'Tenue, ampli et accordage', summary: 'S’installer, régler un son clair et accorder la guitare.',
    lessons: [
      {
        id: 'j1-posture', title: 'Posture et tenue',
        objective: 'Tenir la guitare de façon stable et détendue, assis comme debout.',
        why: 'Une mauvaise posture crée des tensions qui limitent la vitesse et peuvent faire mal. Elle est bien plus facile à corriger maintenant que dans six mois.',
        steps: [
          'Assis : la guitare repose sur la cuisse droite, le manche légèrement relevé vers le haut.',
          'Avant-bras droit posé sur le haut de la caisse ; la main tombe naturellement au-dessus des micros.',
          'Main gauche : pouce derrière le manche, paume décollée, doigts arrondis comme autour d’une balle.',
          'Debout : règle la sangle pour que la guitare soit à la même hauteur qu’assis.',
          'Épaules basses, dos droit sans raideur. Respire.',
        ],
        visual: null,
        vigilance: ['Ne regarde pas le manche en te penchant : incline légèrement la guitare au besoin.', 'Poignet gauche aussi droit que possible.'],
        criterion: 'Tu peux lâcher la main gauche sans que la guitare bascule, et aucun point du corps n’est crispé.',
        exerciseIds: ['mobilite'],
      },
      {
        id: 'j1-ampli', title: 'Régler un son clair',
        objective: 'Obtenir un son clair, sans saturation, utilisable pour apprendre et pour la détection au micro.',
        why: 'La saturation masque les erreurs et brouille la détection de hauteur. En son clair, chaque défaut s’entend : c’est ce qu’il faut pour progresser.',
        steps: [
          'Volume de l’ampli à zéro avant de brancher ou débrancher le câble.',
          'Canal clair (« clean »), gain bas, aigus, médiums et basses à midi.',
          'Volume de la guitare au maximum, puis monte le volume de l’ampli jusqu’à un niveau confortable.',
          'Sélecteur de micros sur la position manche pour un son rond, chevalet pour plus de mordant.',
          'Pas d’effet de distorsion, chorus ou delay pendant les exercices.',
        ],
        visual: null,
        vigilance: ['Protège tes oreilles : le volume doit permettre de parler par-dessus.'],
        criterion: 'Une corde grattée fort ne grésille pas et une note tenue décroît proprement.',
        exerciseIds: [],
      },
      {
        id: 'j1-accordage', title: 'Accorder la guitare',
        objective: 'Accorder les six cordes en Mi standard : Mi La Ré Sol Si Mi.',
        why: 'Une guitare désaccordée fait sonner faux même les accords parfaitement doigtés. C’est la première cause des « erreurs » détectées par les applis.',
        steps: [
          'Les cordes de la 6e (grave) à la 1re (aiguë) : Mi, La, Ré, Sol, Si, Mi.',
          'Joue une corde, laisse-la sonner, lis l’écart. Si la note est trop basse, tends la corde ; trop haute, détends-la puis remonte.',
          'Remonte toujours vers la note : la mécanique tient mieux l’accord.',
          'Refais un tour complet : accorder une corde modifie un peu les autres.',
          'Utilise l’accordeur de l’onglet Outils (micro du téléphone) ou ses notes de référence pour accorder à l’oreille.',
        ],
        visual: null,
        vigilance: ['Tourne doucement : un quart de tour change beaucoup la note sur les cordes aiguës.'],
        criterion: 'Les six cordes sont à moins de 5 cents de leur note.',
        exerciseIds: [],
      },
    ],
    test: ['Je m’installe en moins d’une minute dans une posture détendue.', 'Je règle un son clair sans grésillement.', 'J’accorde les six cordes seul.'],
  },
  {
    id: 'j2', number: 2, title: 'Premiers accords ouverts', summary: 'A, D, E, Em, Am, puis Bm7 : former des accords propres et changer lentement.',
    lessons: [
      {
        id: 'j2-premiers-accords', title: 'A, D et E',
        objective: 'Former La, Ré et Mi majeur avec toutes les cordes qui sonnent.',
        why: 'Ces trois accords forment ensemble une tonalité complète (La majeur). Avec eux, des centaines de morceaux deviennent jouables.',
        steps: [
          'Place les doigts un par un en suivant le schéma, sur le bout des doigts, juste derrière la frette.',
          'Gratte une fois lentement de haut en bas, puis joue chaque corde séparément.',
          'Si une corde est sourde, cherche le doigt qui la touche et cambre-le davantage.',
          'Retire la main, secoue-la, et reforme l’accord. Dix fois par accord.',
        ],
        visual: { kind: 'chords', chordIds: ['A', 'D', 'E'] },
        vigilance: ['Pas besoin de serrer fort : rapproche le doigt de la frette plutôt.', 'Le pouce ne remonte pas au-dessus du manche pour ces accords.'],
        criterion: 'Chaque accord se forme en moins de 3 secondes avec toutes ses cordes claires.',
        exerciseIds: ['arpeges'],
      },
      {
        id: 'j2-mineurs-bm7', title: 'Em, Am et le Bm7 de What’s Up',
        objective: 'Former les accords mineurs ouverts et le Bm7, version facile du Si mineur.',
        why: 'What’s Up tourne sur A, Bm, D. Le vrai Bm demande un barré ; le Bm7 garde la couleur mineure et s’apprend en une soirée. C’est une simplification assumée : tu passeras au Bm barré au jalon 10.',
        steps: [
          'Em : deux doigts, six cordes. Am : la forme de Mi décalée d’une corde.',
          'Bm7 : index case 2 sur la 5e corde, majeur case 2 sur la 3e, annulaire case 2 sur la 1re.',
          'Pour Bm7, vérifie spécialement les 4e et 2e cordes à vide : elles doivent sonner.',
        ],
        visual: { kind: 'chords', chordIds: ['Em', 'Am', 'Bm7'] },
        vigilance: ['Dans Bm7, les doigts doivent enjamber les cordes à vide : cambre bien les phalanges.'],
        criterion: 'Bm7 formé en moins de 3 secondes avec les 5 cordes qui sonnent.',
        exerciseIds: ['arpeges', 'changements-accords'],
      },
      {
        id: 'j2-changements', title: 'Changer d’accord lentement et proprement',
        objective: 'Enchaîner A → Bm7 → D → A sans arrêt, un accord par mesure lente.',
        why: 'A, Bm et D sont les degrés I, II et IV de La majeur : Bm et D partagent Ré et Fa♯, D et A partagent La : chaque passage garde des notes communes, d’où un enchaînement si naturel à l’oreille. Côté doigts, des repères communs rendent le passage rapide.',
        steps: [
          'A → Bm7 : l’index quitte la 4e corde pour la 5e ; les autres doigts se déplacent en bloc.',
          'Bm7 → D : l’annulaire passe de la 1re à la 2e corde case 3, l’index monte sur la 3e corde.',
          'D → A : les trois doigts reviennent en ligne sur la case 2.',
          'Au métronome à 50 BPM : 4 clics par accord, gratte seulement sur le premier.',
        ],
        visual: { kind: 'chords', chordIds: ['A', 'Bm7', 'D'] },
        vigilance: ['Anticipe : pense à l’accord suivant pendant le 4e clic.'],
        criterion: 'Quatre tours de A → Bm7 → D → A à 50 BPM sans manquer un premier temps.',
        exerciseIds: ['changements-accords'],
        song: 'What’s Up — 4 Non Blondes : la boucle A → Bm → D → A, un accord par mesure.',
      },
    ],
    test: ['A, D, E, Em, Am et Bm7 sonnent proprement en arpège.', 'Je change A → Bm7 → D → A quatre fois à 50 BPM sans arrêt.'],
  },
  {
    id: 'j3', number: 3, title: 'Rythmiques de base', summary: 'Main droite détendue, coups vers le bas, puis le motif ↓ ↓↑ ↑↓↑.',
    lessons: [
      {
        id: 'j3-coups-bas', title: 'Coups vers le bas, au clic',
        objective: 'Gratter en noires puis en croches parfaitement calé sur le métronome.',
        why: 'Le rythme compte plus que la justesse : un auditeur pardonne une note, pas un temps qui boite.',
        steps: [
          'Médiator tenu souplement, mouvement du poignet, pas du bras.',
          'Noires : un coup vers le bas par clic, sur l’accord de La, à 70 BPM.',
          'Croches : deux coups vers le bas par clic.',
          'Compte à voix haute : « 1 et 2 et 3 et 4 et ».',
        ],
        visual: null,
        vigilance: ['Le médiator traverse les cordes, il ne les « creuse » pas.'],
        criterion: 'Une minute de noires puis de croches sans décalage avec le clic.',
        exerciseIds: ['coups-bas'],
      },
      {
        id: 'j3-motif-whatsup', title: 'Le motif ↓ ↓↑ ↑↓↑',
        objective: 'Jouer le rythme de What’s Up avec une main droite en balancier continu.',
        why: 'Ce motif paraît compliqué si on pense « coups ». Avec un balancier constant (bas sur les temps, haut entre les temps), il devient automatique : la main ne fait que choisir quand toucher.',
        steps: [
          'Main qui balance en croches, sans s’arrêter.',
          'Touche : 1 ↓, 2 ↓, et ↑, (3 dans le vide), et ↑, 4 ↓, et ↑.',
          'D’abord cordes étouffées, puis sur La, puis sur la boucle A → Bm7 → D → A.',
          'Commence à 60 BPM et monte par paliers de 4 jusqu’à 80.',
        ],
        visual: { kind: 'tab', text: `1    et   2    et   3    et   4    et\n↓         ↓    ↑         ↑    ↓    ↑` },
        vigilance: ['Si le motif se casse, reviens aux cordes étouffées : le problème est presque toujours le balancier.'],
        criterion: 'Huit mesures du motif sur la boucle complète à 70 BPM.',
        exerciseIds: ['rythme-whatsup'],
        song: 'What’s Up — 4 Non Blondes : ce motif sur chaque mesure, tempo de travail 70 à 80 BPM (original environ 134).',
      },
    ],
    test: ['Croches en coups vers le bas calées sur le clic pendant une minute.', 'Le motif ↓ ↓↑ ↑↓↑ tient 8 mesures à 70 BPM sur A → Bm7 → D → A.'],
  },
  {
    id: 'j4', number: 4, title: 'Contrôle du bruit', summary: 'Étouffer les cordes inutiles avec les deux mains : indispensable en électrique.',
    lessons: [
      {
        id: 'j4-etouffement', title: 'Étouffer avec les deux mains',
        objective: 'Garder le silence sur toutes les cordes qui ne jouent pas.',
        why: 'Un ampli amplifie aussi les vibrations involontaires. Les guitaristes au son « propre » ne jouent pas plus juste : ils étouffent mieux.',
        steps: [
          'Main gauche : le bout de l’index touche légèrement la corde au-dessus de celle qu’il joue ; le dessous des doigts effleure les cordes plus aiguës.',
          'Main droite : la paume repose sur les cordes graves inutilisées.',
          'Pour arrêter une note : relâche la pression du doigt sans le décoller.',
          'Teste avec un peu de gain : tout bruit entre les notes est une corde à étouffer.',
        ],
        visual: null,
        vigilance: ['Effleurer, jamais appuyer sur les cordes étouffées.'],
        criterion: 'Silence complet entre les notes avec un gain moyen.',
        exerciseIds: ['controle-bruit'],
      },
    ],
    test: ['Entre deux notes de l’exercice, aucune corde ne sonne, même avec un peu de gain.'],
  },
  {
    id: 'j5', number: 5, title: 'Power chords et palm muting', summary: 'La forme mobile à deux notes et le son « chug » du rock.',
    lessons: [
      {
        id: 'j5-power', title: 'Power chords',
        objective: 'Jouer et déplacer la forme de power chord sur les cordes 6 et 5.',
        why: 'Un power chord ne contient que la fondamentale et la quinte : ni majeur ni mineur, il reste clair même très saturé. Une seule forme suffit pour tout le manche.',
        steps: [
          'Index sur la fondamentale, annulaire (ou annulaire + auriculaire) deux cases plus haut sur la corde suivante.',
          'Le nom de l’accord est celui de la note sous l’index.',
          'Déplace la forme en relâchant la pression pendant le trajet.',
        ],
        visual: { kind: 'chords', chordIds: ['E5', 'G5', 'A5', 'C5'] },
        vigilance: ['Le reste des cordes est étouffé par la main gauche.'],
        criterion: 'E5 → G5 → A5 → C5 en croches à 80 BPM, sans corde parasite.',
        exerciseIds: ['power-chords', 'coups-bas'],
      },
      {
        id: 'j5-palm-muting', title: 'Palm muting',
        objective: 'Contrôler la quantité d’étouffement avec la paume droite.',
        why: 'Alterner notes étouffées et ouvertes donne relief et dynamique à une rythmique simple.',
        steps: ['Tranchant de la paume sur les cordes, juste devant le chevalet.', 'Cherche la position où la note reste audible mais courte.', 'Alterne 4 croches étouffées et 4 ouvertes.'],
        visual: null,
        vigilance: ['Poids de la main, pas pression.'],
        criterion: 'Contraste net et régulier entre étouffé et ouvert à 90 BPM.',
        exerciseIds: ['palm-muting'],
      },
    ],
    test: ['Quatre power chords enchaînés à 80 BPM sans bruit parasite.', 'Palm muting régulier à 90 BPM.'],
  },
  {
    id: 'j6', number: 6, title: 'Alternate picking et agilité', summary: 'Chromatique 1-2-3-4, araignée, sauts de cordes.',
    lessons: [
      {
        id: 'j6-alternate', title: 'Alternate picking',
        objective: 'Alterner bas-haut strictement, sur une corde puis en changeant de corde.',
        why: 'L’alternance divise par deux le travail de la main droite. C’est la clé de la vitesse et de la régularité.',
        steps: ['Sur une corde : bas-haut régulier au tempo de départ.', 'Puis le chromatique 1-2-3-4 en gardant l’alternance au passage de corde.', 'Monte de 4 BPM quand c’est propre trois fois de suite.'],
        visual: null,
        vigilance: ['Amplitude minuscule ; le médiator reste près des cordes.'],
        criterion: 'Chromatique complet en alternance stricte à 80 BPM en croches.',
        exerciseIds: ['alternate-picking', 'chromatique-1234'],
      },
      {
        id: 'j6-agilite', title: 'Araignée et sauts de cordes',
        objective: 'Rendre les doigts indépendants et viser les cordes avec précision.',
        why: 'Les morceaux réels sautent sans cesse de corde en corde. Ces deux exercices en isolent la difficulté.',
        steps: ['L’araignée lentement, doigts posés jusqu’au dernier moment.', 'Sauts de cordes en croches, sans toucher la corde sautée.'],
        visual: null,
        vigilance: ['Fais une pause dès que la main fatigue.'],
        criterion: 'Les deux exercices propres au tempo de départ.',
        exerciseIds: ['araignee', 'sauts-cordes'],
      },
    ],
    test: ['Chromatique en alternance stricte à 80 BPM.', 'Araignée et sauts de cordes propres au tempo de départ.'],
  },
  {
    id: 'j7', number: 7, title: 'Hammer-on, pull-off, slides', summary: 'Les liaisons de la main gauche.',
    lessons: [
      {
        id: 'j7-liaisons', title: 'Liaisons',
        objective: 'Faire sonner des notes sans attaque de la main droite.',
        why: 'Les liaisons donnent du legato et de l’expression ; on les retrouve dans presque tous les riffs et solos.',
        steps: ['Hammer-on : frappe nette du bout du doigt.', 'Pull-off : accroche et tire la corde en lâchant.', 'Slide : pression constante jusqu’à la case visée.'],
        visual: { kind: 'tab', text: 'G|-5h7p5---5/7-7\\5-|' },
        vigilance: ['Les cordes voisines restent muettes.'],
        criterion: '5h7p5 et 5/7\\5 avec un volume égal, sur deux cordes.',
        exerciseIds: ['hammer-pull', 'slides'],
      },
    ],
    test: ['Hammer-on, pull-off et slide sonnent au même volume que la note attaquée.'],
  },
  {
    id: 'j8', number: 8, title: 'Pentatonique mineure', summary: 'La position 1 en La et un phrasé simple.',
    lessons: [
      {
        id: 'j8-penta', title: 'Position 1 de La mineur',
        objective: 'Connaître la boîte de pentatonique de La et en tirer de courtes phrases.',
        why: 'Cinq notes qui sonnent bien sur presque tout le rock et le blues en La. Quand tu connais une boîte, tu peux improviser immédiatement.',
        steps: [
          'Mémorise la boîte : cases 5 et 8 sur les cordes extérieures, 5 et 7 au milieu.',
          'Repère les La (fondamentales) : c’est là que les phrases se posent.',
          'Phrase simple : 3 ou 4 notes, puis silence, puis réponse.',
        ],
        visual: { kind: 'scale', root: 9, scaleId: 'penta-mineure' },
        vigilance: ['Un doigt par case, la main ne bouge pas.'],
        criterion: 'Boîte complète montée et descendue à 70 BPM en croches.',
        exerciseIds: ['penta-box1'],
      },
    ],
    test: ['Je monte et descends la boîte à 70 BPM sans hésiter.', 'Je retrouve les trois La de la position sans regarder le schéma.'],
  },
  {
    id: 'j9', number: 9, title: 'Bends et vibrato', summary: 'Des notes justes et vivantes, vérifiées à l’accordeur.',
    lessons: [
      {
        id: 'j9-bends', title: 'Bends et vibrato justes',
        objective: 'Atteindre une note cible en bend, et tenir une note avec un vibrato régulier.',
        why: 'Ce sont les gestes les plus « vocaux » de la guitare électrique, et ceux qui trahissent le plus vite une imprécision.',
        steps: ['Écoute la note cible, puis monte le bend jusqu’à elle.', 'Plusieurs doigts poussent, le poignet tourne.', 'Vibrato : petits bends réguliers, calés sur le clic.'],
        visual: { kind: 'tab', text: 'G|-9---7b9---7b9r7---|\nB|-8~~~~~~~~--------|' },
        vigilance: ['Ne force pas avec un seul doigt.'],
        criterion: 'Bend d’un ton juste (à moins de 20 cents) et tenu deux secondes.',
        exerciseIds: ['bends', 'vibrato'],
      },
    ],
    test: ['Bend d’un ton juste et tenu.', 'Vibrato régulier pendant 4 temps.'],
  },
  {
    id: 'j10', number: 10, title: 'Barré, arpèges et lecture de tablature', summary: 'Le Bm complet, les arpèges et la lecture autonome.',
    lessons: [
      {
        id: 'j10-barre', title: 'Le barré, jusqu’au Bm complet',
        objective: 'Passer de Bm7 et du petit barré de Fa au vrai Bm barré.',
        why: 'Le barré libère tout le manche : une seule forme donne tous les accords majeurs ou mineurs. C’est aussi le vrai Bm de What’s Up.',
        steps: ['Petit barré de Fa sur deux cordes.', 'Index couché seul sur la case 2, puis ajout des autres doigts du Bm.', 'Alterne Bm7 et Bm dans la boucle de What’s Up.'],
        visual: { kind: 'chords', chordIds: ['F-petit', 'Bm', 'F'] },
        vigilance: ['Ne compense pas par la force : placement de l’index, coude près du corps.'],
        criterion: 'Bm barré avec les 5 cordes claires en arpège, une fois sur deux.',
        exerciseIds: ['barre'],
        song: 'What’s Up — 4 Non Blondes : remplace Bm7 par Bm dans la boucle.',
      },
      {
        id: 'j10-tablature', title: 'Lire une tablature',
        objective: 'Lire seul une tablature trouvée en ligne et en repérer les erreurs probables.',
        why: 'La tablature est la langue commune des guitaristes, mais celles du web sont de qualité très variable. Savoir les lire et les vérifier rend autonome.',
        steps: [
          'Six lignes : la ligne du haut est la corde aiguë (Mi aigu), celle du bas la corde grave.',
          'Les chiffres sont les cases ; 0 = corde à vide.',
          'Notes alignées verticalement = jouées ensemble.',
          'Symboles : h hammer-on, p pull-off, / et \\ slides, b bend, r relâché, ~ vibrato, x note étouffée, P.M. palm muting.',
          'Le rythme n’est souvent pas noté : écoute le morceau original.',
        ],
        visual: { kind: 'tab', text: 'e|-----------------|\nB|-----5h7---------|\nG|-7b9------7~~~---|\nD|-----------------|\nA|-----------------|\nE|-----------------|' },
        vigilance: ['Si une tablature sonne faux, vérifie d’abord ton accordage, puis compare avec une autre version.'],
        criterion: 'Tu lis et joues les tablatures des exercices sans aide.',
        exerciseIds: ['arpeges'],
      },
    ],
    test: ['Bm barré clair en arpège une fois sur deux.', 'Je lis une tablature inconnue de quatre mesures.'],
  },
];

export const ALL_LESSONS: readonly Lesson[] = MILESTONES.flatMap((m) => m.lessons);

export function getMilestone(id: string): Milestone | undefined {
  return MILESTONES.find((m) => m.id === id);
}

export function getLesson(id: string): { lesson: Lesson; milestone: Milestone } | undefined {
  for (const milestone of MILESTONES) {
    const lesson = milestone.lessons.find((l) => l.id === id);
    if (lesson) return { lesson, milestone };
  }
  return undefined;
}
