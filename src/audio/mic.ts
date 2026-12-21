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
 * Écoute le micro uniquement quand `active` est vrai (donc après un appui explicite).
 * Le son est analysé en direct, en mémoire : rien n'est enregistré ni envoyé.
 * Le micro est coupé dès que `active` repasse à faux ou que la page est quittée.
 */
export function useMicPitch(active: boolean): MicState {
  const [state, setState] = useState<MicState>({ status: 'off', error: null, reading: null, noiseFloorDb: null });
  const smoother = useRef(new PitchSmoother());
  const floor = useRef(new NoiseFloorTracker());

  useEffect(() => {
    if (!active) {
      setState((s) => (s.status === 'off' ? s : { ...s, status: 'off', reading: null }));
      return;
    }
    let cancelled = false;
    let stream: MediaStream | null = null;
    let raf = 0;
    let source: MediaStreamAudioSourceNode | null = null;
    setState({ status: 'demande', error: null, reading: null, noiseFloorDb: null });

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
        const buf = new Float32Array(analyser.fftSize);
        smoother.current.reset();
        let frame = 0;
        let lastConfidence: number | null = null;
        let lastFreq: number | null = null;
        let lastPitchAt = 0;
        setState((s) => ({ ...s, status: 'ecoute' }));
        const loop = () => {
          if (cancelled) return;
          analyser.getFloatTimeDomainData(buf);
          const levelDb = toDb(rms(buf));
          floor.current.push(levelDb);
          const now = performance.now();
          if (levelDb > SILENCE_DB) {
            const p = detectPitch(buf, ctx.sampleRate);
            lastConfidence = p ? p.confidence : 0;
            if (p && p.confidence >= 0.8) {
              lastFreq = smoother.current.push(p.freq);
              lastPitchAt = now;
            }
          } else {
            lastConfidence = null;
          }
          // La dernière note reste affichée un court instant pendant que la corde s'éteint.
          if (now - lastPitchAt > 700) lastFreq = null;
          if (frame++ % 3 === 0) {
            setState({
              status: 'ecoute',
              error: null,
              reading: { levelDb, freq: lastFreq, confidence: lastConfidence },
              noiseFloorDb: floor.current.value,
            });
          }
          raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
      } catch (e) {
        if (!cancelled) setState({ ...explainError(e), reading: null, noiseFloorDb: null });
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
