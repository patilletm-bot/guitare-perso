/**
 * Bibliothèque d'accords. Cordes dans l'ordre 6 → 1 (Mi grave → Mi aigu).
 * frets : -1 = corde étouffée (x), 0 = à vide, n = case. fingers : 0 = aucun, 1 index … 4 auriculaire.
 * Un test vérifie que chaque forme joue exactement les notes de son nom.
 */

export type ChordCategory = 'majeur' | 'mineur' | 'septieme' | 'couleur' | 'power' | 'barre';

export interface ChordShape {
  id: string;
  symbol: string;
  label: string;
  category: ChordCategory;
  frets: [number, number, number, number, number, number];
  fingers: [number, number, number, number, number, number];
  barre?: { fret: number; fromString: number; toString: number };
  difficulty: 1 | 2 | 3;
  tip: string;
  /** Variante plus facile, signalée comme simplification. */
  simplerId?: string;
  /** Autres formes du même accord ou de remplacement. */
  variantIds?: string[];
}

export const CHORD_CATEGORIES: { id: ChordCategory; label: string }[] = [
  { id: 'majeur', label: 'Majeurs ouverts' },
  { id: 'mineur', label: 'Mineurs ouverts' },
  { id: 'septieme', label: 'Septièmes' },
  { id: 'couleur', label: 'Couleurs (sus, add9, maj7)' },
  { id: 'power', label: 'Power chords' },
  { id: 'barre', label: 'Barrés' },
];

export const CHORDS: readonly ChordShape[] = [
  // Majeurs ouverts
  { id: 'C', symbol: 'C', label: 'Do majeur', category: 'majeur', frets: [-1, 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0], difficulty: 2, tip: 'Annulaire sur la 5e corde pour la basse ; ne gratte pas la 6e.', variantIds: ['Cmaj7', 'Cadd9'] },
  { id: 'D', symbol: 'D', label: 'Ré majeur', category: 'majeur', frets: [-1, -1, 0, 2, 3, 2], fingers: [0, 0, 0, 1, 3, 2], difficulty: 1, tip: 'Gratte seulement les 4 cordes aiguës : la basse est la 4e corde à vide.', variantIds: ['Dsus2', 'Dsus4', 'D5'] },
  { id: 'E', symbol: 'E', label: 'Mi majeur', category: 'majeur', frets: [0, 2, 2, 1, 0, 0], fingers: [0, 2, 3, 1, 0, 0], difficulty: 1, tip: 'Les six cordes sonnent ; l’index sur la 3e corde, case 1.', variantIds: ['E5', 'E7'] },
  { id: 'G', symbol: 'G', label: 'Sol majeur', category: 'majeur', frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, 0, 0, 0, 3], difficulty: 2, tip: 'Garde les 3 cordes du milieu bien dégagées : doigts arrondis.', variantIds: ['G-rock', 'G5'] },
  { id: 'G-rock', symbol: 'G', label: 'Sol majeur (forme rock)', category: 'majeur', frets: [3, 2, 0, 0, 3, 3], fingers: [2, 1, 0, 0, 3, 4], difficulty: 2, tip: 'Avec le Ré sur la 2e corde : son plus plein et enchaînement facile vers C ou D.', variantIds: ['G'] },
  { id: 'A', symbol: 'A', label: 'La majeur', category: 'majeur', frets: [-1, 0, 2, 2, 2, 0], fingers: [0, 0, 1, 2, 3, 0], difficulty: 1, tip: 'Trois doigts serrés sur la case 2 ; laisse sonner la 1re corde à vide.', variantIds: ['A5', 'Asus2', 'A7'] },

  // Mineurs ouverts
  { id: 'Am', symbol: 'Am', label: 'La mineur', category: 'mineur', frets: [-1, 0, 2, 2, 1, 0], fingers: [0, 0, 2, 3, 1, 0], difficulty: 1, tip: 'Même forme que Mi majeur, décalée d’une corde vers le bas.', variantIds: ['Am7'] },
  { id: 'Dm', symbol: 'Dm', label: 'Ré mineur', category: 'mineur', frets: [-1, -1, 0, 2, 3, 1], fingers: [0, 0, 0, 2, 3, 1], difficulty: 2, tip: 'Index sur la 1re corde, case 1 : appuie bien près de la frette.', variantIds: ['Dm7'] },
  { id: 'Em', symbol: 'Em', label: 'Mi mineur', category: 'mineur', frets: [0, 2, 2, 0, 0, 0], fingers: [0, 2, 3, 0, 0, 0], difficulty: 1, tip: 'Le plus simple : deux doigts, six cordes.', variantIds: ['Em7'] },

  // Septièmes
  { id: 'A7', symbol: 'A7', label: 'La septième', category: 'septieme', frets: [-1, 0, 2, 0, 2, 0], fingers: [0, 0, 2, 0, 3, 0], difficulty: 1, tip: 'La 3e corde à vide doit sonner : doigts bien verticaux.' },
  { id: 'B7', symbol: 'B7', label: 'Si septième', category: 'septieme', frets: [-1, 2, 1, 2, 0, 2], fingers: [0, 2, 1, 3, 0, 4], difficulty: 2, tip: 'Le Si sans barré. La 2e corde à vide est piégeuse : vérifie-la seule.' },
  { id: 'C7', symbol: 'C7', label: 'Do septième', category: 'septieme', frets: [-1, 3, 2, 3, 1, 0], fingers: [0, 3, 2, 4, 1, 0], difficulty: 2, tip: 'Forme de Do avec l’auriculaire en plus sur la 3e corde.' },
  { id: 'D7', symbol: 'D7', label: 'Ré septième', category: 'septieme', frets: [-1, -1, 0, 2, 1, 2], fingers: [0, 0, 0, 2, 1, 3], difficulty: 1, tip: 'Un triangle inversé par rapport à Ré.' },
  { id: 'E7', symbol: 'E7', label: 'Mi septième', category: 'septieme', frets: [0, 2, 0, 1, 0, 0], fingers: [0, 2, 0, 1, 0, 0], difficulty: 1, tip: 'Mi majeur sans le majeur : la 4e corde à vide sonne.' },
  { id: 'G7', symbol: 'G7', label: 'Sol septième', category: 'septieme', frets: [3, 2, 0, 0, 0, 1], fingers: [3, 2, 0, 0, 0, 1], difficulty: 2, tip: 'Index sur la 1re corde, case 1.' },
  { id: 'Am7', symbol: 'Am7', label: 'La mineur septième', category: 'septieme', frets: [-1, 0, 2, 0, 1, 0], fingers: [0, 0, 2, 0, 1, 0], difficulty: 1, tip: 'La mineur sans l’annulaire.' },
  { id: 'Dm7', symbol: 'Dm7', label: 'Ré mineur septième', category: 'septieme', frets: [-1, -1, 0, 2, 1, 1], fingers: [0, 0, 0, 2, 1, 1], difficulty: 2, tip: 'Petit barré de l’index sur les 2 cordes aiguës.' },
  { id: 'Em7', symbol: 'Em7', label: 'Mi mineur septième', category: 'septieme', frets: [0, 2, 2, 0, 3, 0], fingers: [0, 1, 2, 0, 4, 0], difficulty: 1, tip: 'Mi mineur avec le Ré aigu sur la 2e corde.' },
  { id: 'Bm7', symbol: 'Bm7', label: 'Si mineur septième', category: 'septieme', frets: [-1, 2, 0, 2, 0, 2], fingers: [0, 1, 0, 2, 0, 3], difficulty: 2, tip: 'Le Si mineur du débutant, sans barré. Les 4e et 2e cordes à vide doivent sonner : doigts bien cambrés.', variantIds: ['Bm'] },
  { id: 'Fsharp-m7', symbol: 'F#m7', label: 'Fa dièse mineur septième', category: 'septieme', frets: [2, 0, 2, 2, 2, 0], fingers: [1, 0, 2, 3, 4, 0], difficulty: 2, tip: 'Le Fa dièse mineur sans barré. La 5e et la 1re corde sonnent à vide : doigts bien cambrés.', variantIds: ['Fsharp-m'] },
  { id: 'C#m7', symbol: 'C#m7', label: 'Do dièse mineur septième', category: 'septieme', frets: [-1, 4, 2, 1, 0, 0], fingers: [0, 4, 2, 1, 0, 0], difficulty: 2, tip: 'Le Do dièse mineur sans barré, avec les deux cordes aiguës à vide. Ne gratte pas la 6e corde.', variantIds: ['C#m'] },

  // Couleurs
  { id: 'Cmaj7', symbol: 'Cmaj7', label: 'Do majeur septième', category: 'couleur', frets: [-1, 3, 2, 0, 0, 0], fingers: [0, 3, 2, 0, 0, 0], difficulty: 1, tip: 'Do sans l’index : son doux et rêveur.' },
  { id: 'Fmaj7', symbol: 'Fmaj7', label: 'Fa majeur septième', category: 'couleur', frets: [-1, -1, 3, 2, 1, 0], fingers: [0, 0, 3, 2, 1, 0], difficulty: 1, tip: 'Le Fa sans barré. Laisse la 1re corde sonner à vide.', variantIds: ['F-petit', 'F'] },
  { id: 'Dmaj7', symbol: 'Dmaj7', label: 'Ré majeur septième', category: 'couleur', frets: [-1, -1, 0, 2, 2, 2], fingers: [0, 0, 0, 1, 1, 1], difficulty: 2, tip: 'Petit barré de l’index sur la case 2, trois cordes.' },
  { id: 'Asus2', symbol: 'Asus2', label: 'La sus2', category: 'couleur', frets: [-1, 0, 2, 2, 0, 0], fingers: [0, 0, 1, 2, 0, 0], difficulty: 1, tip: 'La majeur sans le doigt sur la 2e corde : son ouvert.' },
  { id: 'Asus4', symbol: 'Asus4', label: 'La sus4', category: 'couleur', frets: [-1, 0, 2, 2, 3, 0], fingers: [0, 0, 1, 2, 3, 0], difficulty: 1, tip: 'Alterne avec La majeur pour animer un accord tenu.' },
  { id: 'Dsus2', symbol: 'Dsus2', label: 'Ré sus2', category: 'couleur', frets: [-1, -1, 0, 2, 3, 0], fingers: [0, 0, 0, 1, 3, 0], difficulty: 1, tip: 'Ré majeur sans le majeur sur la 1re corde.' },
  { id: 'Dsus4', symbol: 'Dsus4', label: 'Ré sus4', category: 'couleur', frets: [-1, -1, 0, 2, 3, 3], fingers: [0, 0, 0, 1, 2, 3], difficulty: 1, tip: 'Alterne avec Ré : l’auriculaire monte et redescend.' },
  { id: 'Cadd9', symbol: 'Cadd9', label: 'Do add9', category: 'couleur', frets: [-1, 3, 2, 0, 3, 0], fingers: [0, 2, 1, 0, 3, 0], difficulty: 1, tip: 'Très pratique avec la forme rock de Sol : annulaire et auriculaire restent sur place.' },

  // Power chords
  { id: 'E5', symbol: 'E5', label: 'Power chord de Mi', category: 'power', frets: [0, 2, 2, -1, -1, -1], fingers: [0, 1, 2, 0, 0, 0], difficulty: 1, tip: 'Trois cordes seulement : la main gauche étouffe les autres en les effleurant.' },
  { id: 'A5', symbol: 'A5', label: 'Power chord de La', category: 'power', frets: [-1, 0, 2, 2, -1, -1], fingers: [0, 0, 1, 2, 0, 0], difficulty: 1, tip: 'Pose légèrement le pouce ou la paume sur la 6e corde pour la faire taire.' },
  { id: 'D5', symbol: 'D5', label: 'Power chord de Ré', category: 'power', frets: [-1, -1, 0, 2, 3, -1], fingers: [0, 0, 0, 1, 2, 0], difficulty: 1, tip: 'Le dessous de l’index étouffe la 1re corde.' },
  { id: 'G5', symbol: 'G5', label: 'Power chord de Sol', category: 'power', frets: [3, 5, 5, -1, -1, -1], fingers: [1, 3, 4, 0, 0, 0], difficulty: 2, tip: 'Forme mobile : index sur la fondamentale, annulaire et auriculaire deux cases plus loin.' },
  { id: 'F5', symbol: 'F5', label: 'Power chord de Fa', category: 'power', frets: [1, 3, 3, -1, -1, -1], fingers: [1, 3, 4, 0, 0, 0], difficulty: 2, tip: 'Même forme que G5, deux cases plus bas.' },
  { id: 'C5', symbol: 'C5', label: 'Power chord de Do', category: 'power', frets: [-1, 3, 5, 5, -1, -1], fingers: [0, 1, 3, 4, 0, 0], difficulty: 2, tip: 'Forme mobile sur la 5e corde ; le bout de l’index étouffe la 6e.' },
  { id: 'B5', symbol: 'B5', label: 'Power chord de Si', category: 'power', frets: [-1, 2, 4, 4, -1, -1], fingers: [0, 1, 3, 4, 0, 0], difficulty: 2, tip: 'Forme mobile sur la 5e corde, case 2.' },
  { id: 'Bb5', symbol: 'Bb5', label: 'Power chord de Si bémol', category: 'power', frets: [-1, 1, 3, 3, -1, -1], fingers: [0, 1, 3, 4, 0, 0], difficulty: 2, tip: 'Forme mobile sur la 5e corde, case 1 : utile dans Smoke on the Water.' },
  { id: 'Db5', symbol: 'Db5', label: 'Power chord de Ré bémol', category: 'power', frets: [-1, 4, 6, 6, -1, -1], fingers: [0, 1, 3, 4, 0, 0], difficulty: 2, tip: 'Forme mobile sur la 5e corde, case 4.' },
  { id: 'Ab5', symbol: 'Ab5', label: 'Power chord de La bémol', category: 'power', frets: [4, 6, 6, -1, -1, -1], fingers: [1, 3, 4, 0, 0, 0], difficulty: 2, tip: 'Forme mobile sur la 6e corde, case 4.' },
  { id: 'G#5', symbol: 'G#5', label: 'Power chord de Sol dièse', category: 'power', frets: [4, 6, 6, -1, -1, -1], fingers: [1, 3, 4, 0, 0, 0], difficulty: 2, tip: 'Même forme que Ab5 (même son), case 4 sur la 6e corde.' },
  { id: 'F#5', symbol: 'F#5', label: 'Power chord de Fa dièse', category: 'power', frets: [2, 4, 4, -1, -1, -1], fingers: [1, 3, 4, 0, 0, 0], difficulty: 2, tip: 'Forme mobile sur la 6e corde, case 2.' },
  { id: 'Eb5', symbol: 'Eb5', label: 'Power chord de Mi bémol', category: 'power', frets: [-1, 6, 8, 8, -1, -1], fingers: [0, 1, 3, 4, 0, 0], difficulty: 2, tip: 'Forme mobile sur la 5e corde, case 6.' },
  { id: 'D#5', symbol: 'D#5', label: 'Power chord de Ré dièse', category: 'power', frets: [-1, 6, 8, 8, -1, -1], fingers: [0, 1, 3, 4, 0, 0], difficulty: 2, tip: 'Même forme que Eb5 (même son), case 6 sur la 5e corde.' },

  // Barrés
  { id: 'F-petit', symbol: 'F', label: 'Fa majeur (petit barré)', category: 'barre', frets: [-1, -1, 3, 2, 1, 1], fingers: [0, 0, 3, 2, 1, 1], barre: { fret: 1, fromString: 4, toString: 5 }, difficulty: 2, tip: 'L’index couche les 2 cordes aiguës : une étape avant le grand barré.', simplerId: 'Fmaj7', variantIds: ['F'] },
  { id: 'F', symbol: 'F', label: 'Fa majeur (barré complet)', category: 'barre', frets: [1, 3, 3, 2, 1, 1], fingers: [1, 3, 4, 2, 1, 1], barre: { fret: 1, fromString: 0, toString: 5 }, difficulty: 3, tip: 'L’index bien droit, côté osseux contre les cordes ; le coude près du corps.', simplerId: 'F-petit', variantIds: ['Fmaj7', 'F5'] },
  { id: 'Bm', symbol: 'Bm', label: 'Si mineur (barré)', category: 'barre', frets: [-1, 2, 4, 4, 3, 2], fingers: [0, 1, 3, 4, 2, 1], barre: { fret: 2, fromString: 1, toString: 5 }, difficulty: 3, tip: 'Barré case 2 depuis la 5e corde. Commence par le Bm7 et passe au barré quand Fa petit barré est propre.', simplerId: 'Bm7', variantIds: ['Bm7', 'B5'] },
  { id: 'Fsharp-m', symbol: 'F#m', label: 'Fa dièse mineur (barré)', category: 'barre', frets: [2, 4, 4, 2, 2, 2], fingers: [1, 3, 4, 1, 1, 1], barre: { fret: 2, fromString: 0, toString: 5 }, difficulty: 3, tip: 'Forme de Mi mineur barrée en case 2.', simplerId: 'Fsharp-m7' },
  { id: 'B', symbol: 'B', label: 'Si majeur (barré)', category: 'barre', frets: [-1, 2, 4, 4, 4, 2], fingers: [0, 1, 2, 3, 4, 1], barre: { fret: 2, fromString: 1, toString: 5 }, difficulty: 3, tip: 'Forme de La barrée en case 2.', simplerId: 'B7' },
  { id: 'C#m', symbol: 'C#m', label: 'Do dièse mineur (barré)', category: 'barre', frets: [-1, 4, 6, 6, 5, 4], fingers: [0, 1, 3, 4, 2, 1], barre: { fret: 4, fromString: 1, toString: 5 }, difficulty: 3, tip: 'Même forme que Bm, deux cases plus haut (barré case 4).', simplerId: 'C#m7' },
  { id: 'C#', symbol: 'C#', label: 'Do dièse majeur (barré)', category: 'barre', frets: [-1, 4, 6, 6, 6, 4], fingers: [0, 1, 2, 3, 4, 1], barre: { fret: 4, fromString: 1, toString: 5 }, difficulty: 3, tip: 'Forme de La barrée en case 4, comme B deux cases plus haut.' },
  { id: 'F#', symbol: 'F#', label: 'Fa dièse majeur (barré)', category: 'barre', frets: [2, 4, 4, 3, 2, 2], fingers: [1, 3, 4, 2, 1, 1], barre: { fret: 2, fromString: 0, toString: 5 }, difficulty: 3, tip: 'Forme de Fa barré, une case plus haut (case 2).', simplerId: 'F#5' },
  { id: 'Cm', symbol: 'Cm', label: 'Do mineur (barré)', category: 'barre', frets: [-1, 3, 5, 5, 4, 3], fingers: [0, 1, 3, 4, 2, 1], barre: { fret: 3, fromString: 1, toString: 5 }, difficulty: 3, tip: 'Même forme que Si mineur, une case plus haut.' },
  { id: 'Gm', symbol: 'Gm', label: 'Sol mineur (barré)', category: 'barre', frets: [3, 5, 5, 3, 3, 3], fingers: [1, 3, 4, 1, 1, 1], barre: { fret: 3, fromString: 0, toString: 5 }, difficulty: 3, tip: 'Forme de Mi mineur barrée en case 3.' },
  { id: 'Bb', symbol: 'Bb', label: 'Si bémol majeur (barré)', category: 'barre', frets: [-1, 1, 3, 3, 3, 1], fingers: [0, 1, 3, 3, 3, 1], barre: { fret: 1, fromString: 1, toString: 5 }, difficulty: 3, tip: 'Barré de l’index case 1 depuis la 5e corde, annulaire couché sur les cordes 4, 3 et 2. En attendant, le power chord Bb5 garde la couleur rock.', simplerId: 'Bb5' },
];

export function getChord(id: string): ChordShape | undefined {
  return CHORDS.find((c) => c.id === id);
}

/** Forme par défaut pour un nom d'accord (la plus facile). */
export function chordForSymbol(symbol: string): ChordShape | undefined {
  return [...CHORDS].filter((c) => c.symbol === symbol).sort((a, b) => a.difficulty - b.difficulty)[0];
}
