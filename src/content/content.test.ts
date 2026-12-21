import { describe, expect, it } from 'vitest';
import { CHORDS, getChord } from './chords';
import { EXERCISES, getExercise } from './exercises';
import { ROUTINES } from './routines';
import { ALL_LESSONS, MILESTONES } from './parcours';
import { chordTones, parseChord } from '../music/chords';
import { shapeMidis } from '../music/shapes';
import { STANDARD } from '../music/tunings';
import { mod12 } from '../music/notes';
import { getScaleType } from '../music/scales';

describe('bibliothèque d’accords', () => {
  it('contient au moins 25 accords aux identifiants uniques', () => {
    expect(CHORDS.length).toBeGreaterThanOrEqual(25);
    expect(new Set(CHORDS.map((c) => c.id)).size).toBe(CHORDS.length);
  });

  it.each(CHORDS.map((c) => [c.id, c] as const))('%s joue exactement les notes de son nom', (_, c) => {
    const parsed = parseChord(c.symbol);
    expect(parsed, c.symbol).not.toBeNull();
    const tones = new Set(chordTones(parsed!));
    const played = shapeMidis(c.frets, STANDARD.strings).map(mod12);
    for (const pc of played) expect(tones.has(pc), `${c.id} : note étrangère ${pc}`).toBe(true);
    expect(played, `${c.id} : fondamentale absente`).toContain(parsed!.root);
    // Toutes les notes caractéristiques présentes, sauf la quinte, qu'on peut omettre.
    const fifth = mod12(parsed!.root + 7);
    for (const pc of tones) if (pc !== fifth) expect(played, `${c.id} : il manque ${pc}`).toContain(pc);
    // La basse jouée est la fondamentale.
    expect(mod12(shapeMidis(c.frets, STANDARD.strings)[0]!), `${c.id} : basse`).toBe(parsed!.root);
  });

  it.each(CHORDS.map((c) => [c.id, c] as const))('%s : doigtés cohérents', (_, c) => {
    c.frets.forEach((f, i) => {
      if (f > 0) expect(c.fingers[i], `${c.id} corde ${6 - i}`).toBeGreaterThanOrEqual(1);
      else expect(c.fingers[i], `${c.id} corde ${6 - i}`).toBe(0);
    });
    if (c.barre) {
      for (let s = c.barre.fromString; s <= c.barre.toString; s++) expect(c.frets[s]).toBeGreaterThanOrEqual(c.barre.fret);
    }
    const span = c.frets.filter((f) => f > 0);
    if (span.length) expect(Math.max(...span) - Math.min(...span)).toBeLessThanOrEqual(3);
    for (const id of [c.simplerId, ...(c.variantIds ?? [])].filter(Boolean)) expect(getChord(id!), `${c.id} → ${id}`).toBeDefined();
  });

  it('les accords de What’s Up sont présents avec la simplification Bm → Bm7', () => {
    expect(getChord('A')).toBeDefined();
    expect(getChord('D')).toBeDefined();
    expect(getChord('Bm')!.simplerId).toBe('Bm7');
  });
});

describe('exercices', () => {
  it('au moins 15 exercices complets', () => {
    expect(EXERCISES.length).toBeGreaterThanOrEqual(15);
    expect(new Set(EXERCISES.map((e) => e.id)).size).toBe(EXERCISES.length);
    for (const e of EXERCISES) {
      expect(e.instructions.length, e.id).toBeGreaterThan(0);
      expect(e.vigilance.length, e.id).toBeGreaterThan(0);
      expect(e.criterion.length, e.id).toBeGreaterThan(10);
      expect(e.why.length, e.id).toBeGreaterThan(10);
      if (e.startTempo !== null) expect(e.targetTempo!, e.id).toBeGreaterThanOrEqual(e.startTempo);
      for (const id of e.chordIds ?? []) expect(getChord(id), `${e.id} → ${id}`).toBeDefined();
    }
  });

  it('couvre les techniques demandées par le cahier des charges', () => {
    const ids = EXERCISES.map((e) => e.id);
    for (const id of ['mobilite', 'chromatique-1234', 'araignee', 'controle-bruit', 'palm-muting', 'power-chords', 'alternate-picking', 'hammer-pull', 'penta-box1', 'bends', 'vibrato', 'sauts-cordes', 'arpeges', 'barre']) {
      expect(ids).toContain(id);
    }
  });

  it('au moins 15 exercices avec tempo ou tablature', () => {
    expect(EXERCISES.filter((e) => e.tab || e.startTempo).length).toBeGreaterThanOrEqual(15);
  });
});

describe('routines', () => {
  it('trois routines de 7, 20 et 20 minutes dont les étapes existent', () => {
    expect(ROUTINES.map((r) => r.minutes)).toEqual([7, 20, 20]);
    for (const r of ROUTINES) {
      expect(r.steps.reduce((a, s) => a + s.minutes, 0), r.id).toBe(r.minutes);
      for (const s of r.steps) expect(getExercise(s.exerciseId), `${r.id} → ${s.exerciseId}`).toBeDefined();
    }
  });
});

describe('parcours', () => {
  it('10 jalons numérotés, chacun avec leçons et test', () => {
    expect(MILESTONES.map((m) => m.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    for (const m of MILESTONES) {
      expect(m.lessons.length, m.id).toBeGreaterThan(0);
      expect(m.test.length, m.id).toBeGreaterThan(0);
    }
  });

  it('chaque leçon est complète et ses références existent', () => {
    expect(new Set(ALL_LESSONS.map((l) => l.id)).size).toBe(ALL_LESSONS.length);
    for (const l of ALL_LESSONS) {
      for (const key of ['objective', 'why', 'criterion'] as const) expect(l[key].length, `${l.id}.${key}`).toBeGreaterThan(10);
      expect(l.steps.length, l.id).toBeGreaterThan(0);
      expect(l.vigilance.length, l.id).toBeGreaterThan(0);
      for (const id of l.exerciseIds) expect(getExercise(id), `${l.id} → ${id}`).toBeDefined();
      if (l.visual?.kind === 'chords') for (const id of l.visual.chordIds) expect(getChord(id), `${l.id} → ${id}`).toBeDefined();
      if (l.visual?.kind === 'scale') expect(getScaleType(l.visual.scaleId).id).toBe(l.visual.scaleId);
    }
  });
});
