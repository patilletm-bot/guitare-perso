import { useCallback, useRef, useState } from 'react';
import { useMicFrames, type MicFrame } from '../../audio/mic';
import { rms, toDb } from '../../audio/yin';
import { median } from '../../audio/pitchTracker';
import { OnsetDetector, StringListener } from './stringListener';
import { spectrum } from '../../audio/fft';
import type { StringOutcome } from './diagnose';
import type { Calibration } from '../../data/types';

export interface CheckTarget {
  /** Index 0 à 5 (0 = 6e corde). */
  index: number;
  midi: number;
}

export type MeasuredOutcome = StringOutcome & { confidence: number };

export type CheckPhase = 'off' | 'silence' | 'ecoute' | 'fini';

const QUIET_MS = 1200;

/**
 * Déroule une vérification corde par corde au micro : attend un court silence (les cordes précédentes s'éteignent),
 * puis écoute chaque corde attendue dans l'ordre. Le micro est coupé dès la fin.
 */
export function useStringCheck(targets: readonly CheckTarget[], calibration: Calibration | null, onDone: (outcomes: MeasuredOutcome[], noiseFloorDb: number) => void) {
  const [phase, setPhase] = useState<CheckPhase>('off');
  const [current, setCurrent] = useState(0);
  const [outcomes, setOutcomes] = useState<(StringOutcome & { confidence: number })[]>([]);
  const [levelDb, setLevelDb] = useState<number | null>(null);
  const s = useRef({ phase: 'off' as CheckPhase, levels: [] as { t: number; db: number }[], detector: null as OnsetDetector | null, firstFrameAt: null as number | null, lastOnset: 0, listener: null as StringListener | null, index: 0, floor: -60, frame: 0, sampleRate: 48000, results: [] as (StringOutcome & { confidence: number })[] });

  const newListener = (i: number, sampleRate: number) =>
    new StringListener({ sampleRate, expectedMidi: targets[i]!.midi, noiseFloorDb: s.current.floor, timeoutMs: 8000, ringingMidis: targets.slice(0, i).map((t) => t.midi) });

  const finish = useCallback(() => {
    s.current.phase = 'fini';
    setPhase('fini');
    onDone(s.current.results, s.current.floor);
  }, [onDone]);

  const record = (result: StringOutcome & { confidence: number }, sampleRate: number) => {
    const st = s.current;
    st.results = [...st.results, result];
    setOutcomes(st.results);
    st.index += 1;
    if (st.index >= targets.length) {
      st.listener = null;
      finish();
    } else {
      st.listener = newListener(st.index, sampleRate);
      setCurrent(st.index);
    }
  };

  const onFrame = (f: MicFrame) => {
    const st = s.current;
    if (st.phase === 'off' || st.phase === 'fini') return;
    st.sampleRate = f.sampleRate;
    const db = Math.max(-100, toDb(rms(f.buf)));
    if (st.frame++ % 4 === 0) setLevelDb(db);
    if (st.phase === 'silence') {
      // L'analyseur se remplit pendant ses premiers blocs (zéros) : on les ignore.
      st.firstFrameAt ??= f.t;
      if (f.t - st.firstFrameAt < 250) return;
      // Silence = niveau stable et aucune attaque depuis un moment (les cordes précédentes s'éteignent).
      st.detector ??= new OnsetDetector(f.sampleRate);
      if (st.detector.push(f.t, spectrum(f.buf), db, Math.min(...st.levels.map((l) => l.db), db))) st.lastOnset = f.t;
      st.levels.push({ t: f.t, db });
      st.levels = st.levels.filter((l) => f.t - l.t < 2500);
      const recent = st.levels.filter((l) => f.t - l.t < QUIET_MS).map((l) => l.db);
      const min = Math.min(...st.levels.map((l) => l.db));
      const span = st.levels.length ? f.t - st.levels[0]!.t : 0;
      if (span >= QUIET_MS && f.t - st.lastOnset >= QUIET_MS && recent.length > 5 && Math.max(...recent) - min < 6) {
        const quiet = median(recent)!;
        st.floor = calibration ? Math.max(calibration.noiseFloorDb, quiet) : quiet;
        st.phase = 'ecoute';
        st.listener = newListener(0, f.sampleRate);
        setPhase('ecoute');
      }
      return;
    }
    const v = st.listener?.push(f);
    if (v) record({ index: targets[st.index]!.index, result: v.result, cents: v.cents, heardMidi: v.heardMidi, confidence: v.confidence }, f.sampleRate);
  };

  const listening = phase === 'silence' || phase === 'ecoute';
  const mic = useMicFrames(listening, onFrame);

  const start = () => {
    s.current = { phase: 'silence', levels: [], detector: null, firstFrameAt: null, lastOnset: 0, listener: null, index: 0, floor: calibration?.noiseFloorDb ?? -60, frame: 0, sampleRate: s.current.sampleRate, results: [] };
    setOutcomes([]);
    setCurrent(0);
    setLevelDb(null);
    setPhase('silence');
  };

  const stop = () => {
    s.current.phase = 'off';
    setPhase('off');
  };

  /** La corde ne peut pas être jouée : notée « manquante », on passe à la suivante. */
  const skip = () => {
    if (s.current.phase !== 'ecoute') return;
    record({ index: targets[s.current.index]!.index, result: 'manquante', cents: null, heardMidi: null, confidence: 1 }, s.current.sampleRate);
  };

  return { phase, current, outcomes, levelDb, mic, start, stop, skip };
}
