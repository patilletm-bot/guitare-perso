import type { Song } from '../data/types';

/**
 * « What's Up » de 4 Non Blondes, préchargé comme fiche de travail personnelle :
 * grille, doigtés, rythme et tempos. Pas de paroles (protégées) : tu peux les ajouter via l'import.
 */
export const WHATS_UP_ID = 'precharge-whats-up';
export const WHATS_UP_VERSION_ID = 'precharge-whats-up-v1';

export const WHATS_UP_RAW = `[Grille : tout le morceau]
| A      | Bm     | D      | A      |
Un accord par mesure, la boucle A → Bm → D → A tourne du début à la fin.

[Rythme sur chaque mesure]
1    et   2    et   3    et   4    et
↓         ↓    ↑         ↑    ↓    ↑
La main balance en croches sans s'arrêter ; sur le 3 elle descend dans le vide.

[Doigtés]
Doigtés de la 6e à la 1re corde (x = corde non jouée) :
La x02220, Si mineur septième x20202 pour commencer, Ré xx0232.
Le Si mineur barré complet (x24432) remplace le Bm7 quand le barré est prêt.

[Tempo]
Travail lent entre 70 et 80 BPM, puis montée progressive. Tempo original : environ 134 BPM.`;

export function whatsUpSong(now: string): Song {
  return {
    id: WHATS_UP_ID,
    title: "What's Up",
    artist: '4 Non Blondes',
    key: 'A',
    capo: 0,
    tuning: 'standard',
    originalTempo: 134,
    workTempo: 72,
    difficulty: 2,
    status: 'en-cours',
    progress: 0,
    notes: 'Bm simplifié en Bm7 au début (sans barré). Rythme ↓ ↓↑ ↑↓↑ sur chaque mesure.',
    nextStep: 'Jouer la boucle complète 8 fois d’affilée à 80 BPM avec Bm7, sans arrêt au changement Bm7 → D.',
    favorite: true,
    tags: ['premier morceau'],
    chords: ['A', 'Bm', 'D'],
    origin: 'precharge',
    practice: { transpose: 0, simplify: true, scrollSpeed: 12 },
    lastPracticedAt: null,
    createdAt: now,
    updatedAt: now,
  };
}
