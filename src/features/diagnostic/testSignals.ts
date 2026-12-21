/** Signaux de guitare synthétiques pour les tests (cordes pincées, cordes étouffées, bruit). */
import { synthesizePluck } from '../../audio/pluck';
import { midiToFrequency } from '../../music/notes';

export function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

export type SignalEvent = { at: number; midi: number; kind: 'pluck' | 'mute'; gain?: number };

/** Mixe des événements (instants en secondes) dans un signal mono. */
export function renderEvents(events: SignalEvent[], seconds: number, sampleRate = 48000, noise = 0.001, seed = 1): Float32Array {
  const out = new Float32Array(Math.floor(seconds * sampleRate));
  const random = seeded(seed);
  for (const e of events) {
    const start = Math.floor(e.at * sampleRate);
    const gain = e.gain ?? 1;
    const freq = midiToFrequency(e.midi);
    if (e.kind === 'pluck') {
      const note = synthesizePluck(freq, sampleRate, Math.max(0.1, seconds - e.at), random);
      for (let i = 0; i < note.length && start + i < out.length; i++) out[start + i]! += note[i]! * gain;
    } else {
      // Corde étouffée : petit choc bruité et une trace de hauteur qui s'éteint en quelques dizaines de ms.
      const len = Math.floor(0.12 * sampleRate);
      for (let i = 0; i < len && start + i < out.length; i++) {
        const t = i / sampleRate;
        const v = (random() * 2 - 1) * 0.5 * Math.exp(-t / 0.008) + 0.4 * Math.sin(2 * Math.PI * freq * t) * Math.exp(-t / 0.02);
        out[start + i]! += v * gain;
      }
    }
  }
  for (let i = 0; i < out.length; i++) out[i]! += (random() * 2 - 1) * noise;
  return out;
}

/** Découpe en blocs glissants comme l'analyseur du navigateur (fenêtre 4096, environ 60 blocs par seconde). */
export function* frames(signal: Float32Array, sampleRate = 48000, size = 4096, hop = 800): Generator<{ t: number; buf: Float32Array }> {
  for (let end = size; end <= signal.length; end += hop) {
    yield { t: (end / sampleRate) * 1000, buf: signal.subarray(end - size, end) };
  }
}
