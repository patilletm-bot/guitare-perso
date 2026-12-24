import { getAudioContext } from './context';
import { ticksUntil, tickInterval, type MetronomeSettings, type Tick } from './schedule';

const LOOKAHEAD_S = 0.12;
const FREQ: Record<Tick['kind'], number> = { bar: 1760, beat: 1175, sub: 880 };
const GAIN: Record<Tick['kind'], number> = { bar: 0.9, beat: 0.6, sub: 0.3 };

/**
 * Métronome calé sur l'horloge audio : les clics sont programmés à l'avance avec leur horaire exact,
 * la minuterie ne sert qu'à remplir la file d'attente.
 */
export class Metronome {
  private settings: MetronomeSettings;
  private origin = 0;
  private nextIndex = 0;
  private worker: Worker | null = null;
  private fallback: ReturnType<typeof setInterval> | null = null;
  private listeners = new Set<(tick: Tick) => void>();
  private timers = new Set<ReturnType<typeof setTimeout>>();
  running = false;

  constructor(settings: MetronomeSettings) {
    this.settings = { ...settings };
  }

  onTick(fn: (tick: Tick) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  update(patch: Partial<MetronomeSettings>): void {
    if (!this.running) {
      this.settings = { ...this.settings, ...patch };
      return;
    }
    // Change de tempo sans saut : la nouvelle grille part du prochain clic.
    const ctx = getAudioContext();
    const nextTime = Math.max(ctx.currentTime + 0.05, this.origin + this.nextIndex * tickInterval(this.settings));
    const keepIndex = patch.subdivision === undefined && patch.beatsPerBar === undefined ? this.nextIndex : 0;
    this.settings = { ...this.settings, ...patch };
    this.nextIndex = keepIndex;
    this.origin = nextTime - keepIndex * tickInterval(this.settings);
  }

  start(): void {
    if (this.running) return;
    const ctx = getAudioContext();
    this.running = true;
    this.origin = ctx.currentTime + 0.1;
    this.nextIndex = 0;
    try {
      this.worker = new Worker(new URL('./tickWorker.ts', import.meta.url), { type: 'module' });
      this.worker.onmessage = () => this.pump();
      this.worker.postMessage('start');
    } catch {
      this.fallback = setInterval(() => this.pump(), 25);
    }
    this.pump();
  }

  stop(): void {
    this.running = false;
    this.worker?.postMessage('stop');
    this.worker?.terminate();
    this.worker = null;
    if (this.fallback) clearInterval(this.fallback);
    this.fallback = null;
    this.timers.forEach(clearTimeout);
    this.timers.clear();
  }

  private pump(): void {
    if (!this.running) return;
    const ctx = getAudioContext();
    const ticks = ticksUntil(this.origin, this.nextIndex, ctx.currentTime + LOOKAHEAD_S, this.settings);
    for (const tick of ticks) {
      this.click(ctx, tick);
      const delay = Math.max(0, (tick.time - ctx.currentTime) * 1000);
      const t = setTimeout(() => {
        this.timers.delete(t);
        this.listeners.forEach((fn) => fn(tick));
      }, delay);
      this.timers.add(t);
      this.nextIndex = tick.index + 1;
    }
  }

  private click(ctx: AudioContext, tick: Tick): void {
    playClick(ctx, tick.time, tick.kind);
  }
}

/** Clic de métronome, programmé à l'instant `time` de l'horloge audio. */
export function playClick(ctx: AudioContext, time: number, kind: Tick['kind'], volume = 1, out: AudioNode = ctx.destination): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.value = FREQ[kind];
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, GAIN[kind] * volume), time + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.05);
  osc.connect(gain).connect(out);
  osc.start(time);
  osc.stop(time + 0.06);
}

/** Un clic de métronome tout de suite (décompte). */
export function playBeep(kind: Tick['kind'] = 'beat'): void {
  const ctx = getAudioContext();
  playClick(ctx, ctx.currentTime + 0.01, kind);
}

/** Signal de fin : trois clics rapprochés. */
export function playChime(): void {
  const ctx = getAudioContext();
  [0, 0.15, 0.3].forEach((d, i) => playClick(ctx, ctx.currentTime + 0.01 + d, i === 2 ? 'bar' : 'beat'));
}
