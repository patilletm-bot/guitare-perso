/** Auto-vérifications de posture : une question à laquelle on répond en se regardant, et la correction si c'est non. */
export interface PostureItem {
  id: string;
  question: string;
  fix: string;
}

export interface PostureSection {
  id: string;
  title: string;
  items: PostureItem[];
}

export const POSTURE: readonly PostureSection[] = [
  {
    id: 'installation',
    title: 'Installation',
    items: [
      { id: 'dos', question: 'Mon dos est droit et mes épaules relâchées ?', fix: 'Assieds-toi au bord de la chaise, pieds à plat. Laisse tomber les épaules en expirant.' },
      { id: 'manche', question: 'Le manche monte légèrement, la tête de la guitare vers la hauteur de l’épaule ?', fix: 'Un manche trop bas oblige à casser le poignet gauche. Relève-le un peu ou règle la sangle.' },
      { id: 'regard', question: 'Je vois les cases sans me pencher au-dessus de la guitare ?', fix: 'Incline seulement la tête. Se pencher tend le dos et le bras gauche.' },
    ],
  },
  {
    id: 'main-gauche',
    title: 'Main gauche',
    items: [
      { id: 'pouce', question: 'Mon pouce est derrière le manche, à peu près face au majeur ?', fix: 'Un pouce qui dépasse au-dessus du manche aplatit les doigts et étouffe les cordes. Descends-le derrière le manche pour les accords ouverts.' },
      { id: 'bout-doigts', question: 'Je joue avec le bout des doigts, phalanges arrondies ?', fix: 'Imagine que tu tiens une balle de tennis. Ongles courts pour pouvoir jouer bien à la verticale.' },
      { id: 'frette', question: 'Mes doigts sont juste derrière les frettes ?', fix: 'Plus le doigt est près de la frette, moins il faut appuyer et moins la corde frise.' },
      { id: 'poignet', question: 'Mon poignet est peu plié, sans douleur ?', fix: 'Avance le coude et relève le manche. Une gêne qui dure est un signal d’arrêt.' },
      { id: 'pression', question: 'J’appuie juste assez fort, sans crisper la main ?', fix: 'Cherche la pression minimale qui donne un son clair, puis garde-la. Relâche entre deux accords.' },
    ],
  },
  {
    id: 'main-droite',
    title: 'Main droite',
    items: [
      { id: 'mediator', question: 'Le médiator dépasse peu de mes doigts ?', fix: 'Tiens-le entre le pouce et le côté de l’index, la pointe dépasse de 2 à 3 mm.' },
      { id: 'avant-bras', question: 'Mon avant-bras repose sur le bord de la guitare ?', fix: 'Il sert de point d’appui : le mouvement part du poignet et du coude, pas de l’épaule.' },
      { id: 'paume', question: 'Ma paume ne frotte pas les cordes quand je ne le veux pas ?', fix: 'Pendant une vérification d’accord, décolle la paume. Garde-la sur les cordes seulement pour le palm muting.' },
    ],
  },
  {
    id: 'son',
    title: 'Son et matériel',
    items: [
      { id: 'clair', question: 'Je suis sur le canal clair, sans distorsion ni effet ?', fix: 'La distorsion masque les cordes étouffées et gêne la détection au micro.' },
      { id: 'accordee', question: 'J’ai accordé la guitare aujourd’hui ?', fix: 'Accorde-la avant chaque séance : un accord bien doigté sonne faux sur une guitare désaccordée.' },
      { id: 'volume', question: 'Le téléphone est à 20 à 50 cm du haut-parleur, à un volume confortable ?', fix: 'Trop loin, le micro entend surtout la pièce ; trop fort, le son sature.' },
    ],
  },
];
