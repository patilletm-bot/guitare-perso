import { describe, expect, it } from 'vitest';
import { ROCK_PACK } from '../../content/rockPack';
import { ROCK_PACK_2 } from '../../content/rockPack2';
import { ROCK_PACK_3 } from '../../content/rockPack3';
import { parseTab } from '../morceaux/tabParser';
import { buildGrid, chordAt, positionOf, stepSeconds, suggestFeel } from './grid';
import { PATTERNS } from './patterns';

describe('grille pour le groupe', () => {
  it('une case « | … | » = une mesure ; plusieurs accords se partagent la mesure', () => {
    const g = buildGrid(parseTab('[Couplet]\n| G5 Bb5 | C5 |\n[Refrain]\n| C5 | Ab5 |').sections);
    expect(g.map((p) => p.name)).toEqual(['Couplet', 'Refrain']);
    expect(g[0]!.bars).toEqual([{ section: 'Couplet', chords: ['G5', 'Bb5'] }, { section: 'Couplet', chords: ['C5'] }]);
    expect(chordAt(g[0]!.bars[0]!, 0, 4)).toBe('G5');
    expect(chordAt(g[0]!.bars[0]!, 2, 4)).toBe('Bb5');
  });
  it('accords au-dessus des paroles : une mesure par accord', () => {
    const g = buildGrid(parseTab('[Verse]\nEm        C\nUne ligne inventée\nG    D\nUne autre').sections);
    expect(g[0]!.bars.map((b) => b.chords[0])).toEqual(['Em', 'C', 'G', 'D']);
  });
  it('chaque morceau préchargé a une grille jouable', () => {
    for (const p of [...ROCK_PACK, ...ROCK_PACK_2, ...ROCK_PACK_3]) {
      const g = buildGrid(parseTab(p.raw).sections);
      expect(g.flatMap((x) => x.bars).length, p.song.title).toBeGreaterThan(0);
    }
  });
  it('style proposé d’après la fiche', () => {
    expect(suggestFeel({ tags: ['ballade', '6/8'], notes: '', workTempo: 60, originalTempo: 76 })).toEqual({ style: 'ternaire', meter: '6/8' });
    expect(suggestFeel({ tags: ['punk rock'], notes: '', workTempo: 110, originalTempo: 170 }).style).toBe('punk');
    expect(suggestFeel({ tags: ['metal'], notes: '', workTempo: 80, originalTempo: 120 }).style).toBe('metal');
    expect(suggestFeel({ tags: ['rock'], notes: '', workTempo: 80, originalTempo: 110 }).style).toBe('rock');
  });
});

describe('motifs de grattage et calage', () => {
  it('tous les motifs ont la bonne longueur', () => {
    for (const [k, p] of Object.entries(PATTERNS)) {
      const n = k === 'ternaire' ? 6 : 16;
      expect(p.strum).toHaveLength(n);
    }
  });
  it('position dans la grille, décompte compris, avec ou sans boucle', () => {
    expect(positionOf(3, 16, 2, false)).toEqual({ bar: -1, step: 3 });
    expect(positionOf(16, 16, 2, false)).toEqual({ bar: 0, step: 0 });
    expect(positionOf(16 + 16 + 5, 16, 2, false)).toEqual({ bar: 1, step: 5 });
    expect(positionOf(16 * 3, 16, 2, false)).toBeNull();
    expect(positionOf(16 * 3, 16, 2, true)).toEqual({ bar: 0, step: 0 });
  });
  it('durée d’un pas : double croche en 4/4, croche en 6/8 (tempo à la noire pointée)', () => {
    expect(stepSeconds(120, '4/4')).toBeCloseTo(0.125);
    expect(stepSeconds(60, '6/8')).toBeCloseTo(1 / 3);
  });
});

import { strumSlots } from './StrumLane';
describe('rythme animé', () => {
  it('rock : 8 croches « 1 et 2 et … », motif ↓ ↓↑ ↑↓↑', () => {
    const s = strumSlots('rock');
    expect(s.map((x) => x.label)).toEqual(['1', 'et', '2', 'et', '3', 'et', '4', 'et']);
    expect(s.map((x) => x.strum)).toEqual(['D', null, 'D', 'U', null, 'U', 'D', 'U']);
  });
  it('6/8 : 6 croches', () => {
    expect(strumSlots('ternaire').map((x) => x.strum)).toEqual(['D', null, 'U', 'D', null, 'U']);
  });
});
