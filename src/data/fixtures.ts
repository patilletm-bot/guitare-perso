import type { Tables } from './types';

/** Jeu de données complet (une ligne par table) utilisé par les tests d'export et d'import. */
export function sampleTables(): { [K in keyof Tables]: Tables[K][] } {
  const t = '2026-12-20T18:30:00.000Z';
  return {
    settings: [{
      id: 'settings', textScale: 1.15, weeklyGoalMinutes: 120, weeklyGoalSessions: 6, leftHanded: true,
      preferredTuning: 'drop-d', calibration: { at: t, inputLevelDb: -18.5, noiseFloorDb: -62 },
      lastSongId: 'song-1', lastExerciseId: 'ex-chromatique', lastExportAt: null,
    }],
    songs: [{
      id: 'song-1', title: "What's Up", artist: '4 Non Blondes', key: 'A', capo: 0, tuning: 'standard',
      originalTempo: 134, workTempo: 72, difficulty: 2, status: 'en-cours', progress: 30,
      notes: 'Bm7 pour commencer — « accents » et émojis 🎸 conservés', nextStep: 'Boucle propre à 80 BPM',
      favorite: true, tags: ['premier morceau'], chords: ['A', 'Bm', 'D'], origin: 'precharge', practice: { transpose: 0, simplify: true, scrollSpeed: 20 }, lastPracticedAt: null, createdAt: t, updatedAt: t,
    }],
    songVersions: [{
      id: 'ver-1', songId: 'song-1', label: 'Version de travail', source: 'saisie personnelle', importedAt: t,
      rawText: '[Couplet]\nA   Bm   D   A\n', sections: [{ name: 'Couplet', lines: [{ kind: 'chords', text: 'A   Bm   D   A' }, { kind: 'empty' }] }],
      cleanupLog: [{ line: 3, action: 'ligne vide supprimée', before: '', after: '', reverted: true }],
      personalCorrections: '', reliability: 4, active: true,
    }],
    playlists: [{ id: 'pl-1', name: 'Soirée', kind: 'setlist', songIds: ['song-1'], createdAt: t }],
    sessions: [{
      id: 'ses-1', startedAt: t, endedAt: '2026-12-20T18:45:00.000Z', durationSec: 900, kind: 'seance-du-jour',
      routineId: null, focus: 'rythme', steps: [{ kind: 'morceau', refId: 'song-1', label: "What's Up", plannedSec: 300, doneSec: 280, tempo: 72, done: true }],
      feeling: 4, notes: 'Changement Bm → D encore lent', nextGoal: '76 BPM',
    }],
    exerciseProgress: [{
      exerciseId: 'ex-chromatique', practiceCount: 3, lastPracticedAt: t, bestCleanTempo: 70,
      tempoHistory: [{ at: t, bpm: 70, clean: true }], box: 2, nextReviewAt: '2026-12-23T00:00:00.000Z',
    }],
    lessonProgress: [{ lessonId: 'j1-posture', viewedAt: t, testPassedAt: null, notes: '' }],
    chordProgress: [{ chordId: 'Bm7', favorite: true, mastered: false, lastCheckedAt: null }],
    checks: [{
      id: 'chk-1', at: t, kind: 'accord', target: 'A',
      perString: [{ string: 5, result: 'juste', cents: -3, confidence: 0.92 }, { string: 1, result: 'etouffee', cents: null, confidence: 0.71 }],
      causeId: 'doigt-touche-voisine',
    }],
    meta: [{ key: 'createdAt', value: t }],
    scoreFiles: [{ id: 'score-1', songId: 'song-1', name: 'riff.gp', format: 'gp', sizeBytes: 3, dataBase64: 'AAEC', importedAt: t, trackIndex: 0 }],
  };
}
