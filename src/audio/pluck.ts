import { midiToFrequency } from '../music/notes';
import { getAudioContext } from './context';

/**
 * Corde pincée synthétisée (algorithme de Karplus-Strong) : aucun échantillon sonore embarqué.
 * `random` est injectable pour les tests.
 */
export function synthesizePluck(freq: number, sampleRate: number, seconds = 2, random: () => number = Math.random): Float32Array {
  const length = Math.floor(sampleRate * seconds);
  const out = new Float32Array(length);
  const period = Math.max(2, Math.round(sampleRate / freq));
  const ring = new Float32Array(period);
  for (let i = 0; i < period; i++) ring[i] = random() * 2 - 1;
  // Amortissement plus fort dans les aigus, comme une vraie corde.
  const decay = Math.min(0.999, 0.994 + 0.004 * Math.min(1, 110 / freq));
  let idx = 0;
  for (let n = 0; n < length; n++) {
    const next = (idx + 1) % period;
    const v = ring[idx]!;
    out[n] = v * 0.5;
    ring[idx] = decay * 0.5 * (v + ring[next]!);
    idx = next;
  }
  return out;
}

const cache = new Map<string, AudioBuffer>();

export function pluckBuffer(ctx: AudioContext, midi: number): AudioBuffer {
  const key = `${ctx.sampleRate}:${midi}`;
  let buf = cache.get(key);
  if (!buf) {
    const data = synthesizePluck(midiToFrequency(midi), ctx.sampleRate);
    buf = ctx.createBuffer(1, data.length, ctx.sampleRate);
    buf.copyToChannel(data as Float32Array<ArrayBuffer>, 0);
    cache.set(key, buf);
  }
  return buf;
}

/** Joue une suite de notes MIDI, espacées de `spacing` secondes (0.03 = accord gratté, 0.4 = arpège). */
export function playNotes(midis: number[], spacing = 0.03, volume = 0.7): void {
  const ctx = getAudioContext();
  const start = ctx.currentTime + 0.05;
  const gain = ctx.createGain();
  gain.gain.value = volume / Math.max(1, Math.sqrt(midis.length));
  gain.connect(ctx.destination);
  midis.forEach((midi, i) => {
    const src = ctx.createBufferSource();
    src.buffer = pluckBuffer(ctx, midi);
    src.connect(gain);
    src.start(start + i * spacing);
  });
}
