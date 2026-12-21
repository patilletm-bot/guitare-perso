import { useEffect, useRef, useState } from 'react';
import { getAudioContext } from './context';
import { detectPitch, rms, toDb } from './yin';
import { NoiseFloorTracker, PitchSmoother } from './pitchTracker';

export type MicStatus = 'off' | 'demande' | 'ecoute' | 'refuse' | 'erreur';

export interface MicReading {
  /** Niveau d'entrée en dB (0 = plein niveau). */
  levelDb: number;
  /** Fréquence lissée, ou null si aucune hauteur fiable. */
  freq: number | null;
  /** Confiance de la dernière détection (0 à 1), null sans détection. */
  confidence: number | null;
}

export interface MicState {
  status: MicStatus;
  /** Message d'erreur en français, avec la marche à suivre. */
  error: string | null;
  reading: MicReading | null;
  noiseFloorDb: number | null;
}

/** Bloc audio brut lu sur le micro (copie), horodaté en millisecondes. */
export interface MicFrame {
  t: number;
  buf: Float32Array;
  sampleRate: number;
}

/** En dessous de ce niveau, on ne cherche pas de note : c'est du silence. */
export const SILENCE_DB = -60;

function explainError(e: unknown): { status: MicStatus; error: string } {
  const name = e instanceof DOMException ? e.name : '';
  if (name === 'NotAllowedError' || name === 'SecurityError')
    return { status: 'refuse', error: 'Le micro a été refusé. Autorise-le dans les réglages du navigateur (icône à gauche de l’adresse, puis Autorisations, Micro), puis réessaie.' };
  if (name === 'NotFoundError' || name === 'OverconstrainedError')
    return { status: 'erreur', error: 'Aucun micro trouvé sur cet appareil.' };
  if (name === 'NotReadableError')
    return { status: 'erreur', error: 'Le micro est déjà utilisé par une autre application (appel, dictaphone). Ferme-la puis réessaie.' };
  return { status: 'erreur', error: 'Le micro n’est pas disponible dans ce navigateur. Ouvre l’appli installée ou Chrome à jour.' };
}

/**
 * Ouvre le micro uniquement quand `active` est vrai (donc après un appui explicite) et transmet
 * chaque bloc audio à `onFrame`, environ 60 fois par seconde. Le son est analysé en mémoire,
 * rien n'est enregistré ni envoyé. Le micro est coupé dès que `active` repasse à faux ou que la page est quittée.
 */
export function useMicFrames(active: boolean, onFrame: (frame: MicFrame) => void): { status: MicStatus; error: string | null } {
  const [state, setState] = useState<{ status: MicStatus; error: string | null }>({ status: 'off', error: null });
  const handler = useRef(onFrame);
  handler.current = onFrame;

  useEffect(() => {
    if (!active) {
      setState({ status: 'off', error: null });
      return;
    }
    let cancelled = false;
    let stream: MediaStream | null = null;
    let raf = 0;
    let source: MediaStreamAudioSourceNode | null = null;
    setState({ status: 'demande', error: null });

    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('indisponible');
        stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        const ctx = getAudioContext();
        source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 4096;
        source.connect(analyser);
        setState({ status: 'ecoute', error: null });
        const loop = () => {
          if (cancelled) return;
          const buf = new Float32Array(analyser.fftSize);
          analyser.getFloatTimeDomainData(buf);
          handler.current({ t: performance.now(), buf, sampleRate: ctx.sampleRate });
          raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
      } catch (e) {
        if (!cancelled) setState(explainError(e));
      }
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      source?.disconnect();
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [active]);

  return state;
}

/** Hauteur lissée en direct (accordeur, vérification de note). */
export function useMicPitch(active: boolean): MicState {
  const [data, setData] = useState<{ reading: MicReading | null; noiseFloorDb: number | null }>({ reading: null, noiseFloorDb: null });
  const smoother = useRef(new PitchSmoother());
  const floor = useRef(new NoiseFloorTracker());
  const st = useRef({ frame: 0, lastFreq: null as number | null, lastConfidence: null as number | null, lastPitchAt: 0 });

  const mic = useMicFrames(active, ({ t, buf, sampleRate }) => {
    const s = st.current;
    const levelDb = toDb(rms(buf));
    floor.current.push(levelDb);
    if (levelDb > SILENCE_DB) {
      const p = detectPitch(buf, sampleRate);
      s.lastConfidence = p ? p.confidence : 0;
      if (p && p.confidence >= 0.8) {
        s.lastFreq = smoother.current.push(p.freq);
        s.lastPitchAt = t;
      }
    } else {
      s.lastConfidence = null;
    }
    // La dernière note reste affichée un court instant pendant que la corde s'éteint.
    if (t - s.lastPitchAt > 700) s.lastFreq = null;
    if (s.frame++ % 3 === 0) setData({ reading: { levelDb, freq: s.lastFreq, confidence: s.lastConfidence }, noiseFloorDb: floor.current.value });
  });

  useEffect(() => {
    if (!active) {
      smoother.current.reset();
      setData({ reading: null, noiseFloorDb: null });
    }
  }, [active]);

  return { ...mic, reading: mic.status === 'ecoute' ? data.reading : null, noiseFloorDb: data.noiseFloorDb };
}
