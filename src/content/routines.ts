/** Routines guidées : suites d'exercices minutées. */
export interface RoutineStep {
  exerciseId: string;
  minutes: number;
  focus: string;
}

export interface Routine {
  id: string;
  title: string;
  minutes: number;
  description: string;
  steps: RoutineStep[];
}

export const ROUTINES: readonly Routine[] = [
  {
    id: 'express-7',
    title: 'Express 7 minutes',
    minutes: 7,
    description: 'Pour les soirs chargés : doigts chauds, changements d’accords et rythme de What’s Up.',
    steps: [
      { exerciseId: 'mobilite', minutes: 1, focus: 'Réveiller les mains' },
      { exerciseId: 'chromatique-1234', minutes: 2, focus: 'Un doigt par case, au tempo de départ' },
      { exerciseId: 'changements-accords', minutes: 2, focus: 'A ↔ D puis D ↔ Bm7' },
      { exerciseId: 'rythme-whatsup', minutes: 2, focus: 'Garder le balancier' },
    ],
  },
  {
    id: 'technique-electrique-20',
    title: 'Technique électrique 20 minutes',
    minutes: 20,
    description: 'Main droite, contrôle du bruit, palm muting et power chords.',
    steps: [
      { exerciseId: 'mobilite', minutes: 2, focus: 'Échauffement' },
      { exerciseId: 'chromatique-1234', minutes: 3, focus: 'Synchronisation des deux mains' },
      { exerciseId: 'alternate-picking', minutes: 3, focus: 'Bas-haut régulier' },
      { exerciseId: 'controle-bruit', minutes: 3, focus: 'Silence entre les notes' },
      { exerciseId: 'palm-muting', minutes: 3, focus: 'Position de la paume' },
      { exerciseId: 'power-chords', minutes: 3, focus: 'Changements à l’heure' },
      { exerciseId: 'coups-bas', minutes: 3, focus: 'Régularité' },
    ],
  },
  {
    id: 'manche-expressivite-20',
    title: 'Manche et expressivité 20 minutes',
    minutes: 20,
    description: 'Indépendance des doigts, pentatonique, liés, bends et vibrato.',
    steps: [
      { exerciseId: 'mobilite', minutes: 2, focus: 'Échauffement' },
      { exerciseId: 'araignee', minutes: 3, focus: 'Indépendance des doigts' },
      { exerciseId: 'penta-box1', minutes: 4, focus: 'Position 1 de La mineur' },
      { exerciseId: 'hammer-pull', minutes: 3, focus: 'Volume égal des trois notes' },
      { exerciseId: 'slides', minutes: 2, focus: 'Arriver pile sur la case' },
      { exerciseId: 'bends', minutes: 3, focus: 'Atteindre la note cible' },
      { exerciseId: 'vibrato', minutes: 3, focus: 'Régularité' },
    ],
  },
];

export function getRoutine(id: string): Routine | undefined {
  return ROUTINES.find((r) => r.id === id);
}
