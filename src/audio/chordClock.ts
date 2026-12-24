import { getAudioContext } from './context';
import { playClick } from './metronome';
import { beatsPerBar, meterOf, positionOf, stepSeconds, stepsPerBar, type Style } from '../features/groupe/grid';

const LOOKAHEAD_S = 0.15;

export interface ClockPosition {
  /** Mesure en cours (-1 pendant le décompte). */
  bar: number;
  /** Pas dans la mesure. */
  step: number;
}

/**
 * Horloge de la grille : fait avancer accord, mesure et rythme animé au tempo, calée sur
 * l'horloge audio. Le seul son est le clic du métronome sur les temps, coupable.
 */
export class ChordClock {
  private barCount = 0;
  private style: Style = 'rock';
  private bpm = 90;
  private loop = true;
  private click = 1;
  private step = 0;
  private nextTime = 0;
  private out: GainNode | null = null;
  private worker: Worker | null = null;
  private fallback: ReturnType<typeof setInterval> | null = null;
  private listeners = new Set<(p: ClockPosition | null) => void>();
  private timers = new Set<ReturnType<typeof setTimeout>>();
  private ending = false;
  running = false;

  onPosition(fn: (p: ClockPosition | null) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  start(opts: { barCount: number; style: Style; bpm: number; loop: boolean; click: number }): void {
    this.stop();
    if (!opts.barCount) return;
    const ctx = getAudioContext();
    Object.assign(this, opts);
    this.out = ctx.createGain();
    this.out.connect(ctx.destination);
    this.step = 0;
    this.nextTime = ctx.currentTime + 0.12;
    this.running = true;
    this.ending = false;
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
    const was = this.running;
    this.running = false;
    this.worker?.postMessage('stop');
    this.worker?.terminate();
    this.worker = null;
    if (this.fallback) clearInterval(this.fallback);
    this.fallback = null;
    this.timers.forEach(clearTimeout);
    this.timers.clear();
    const out = this.out;
    if (out) {
      out.gain.setTargetAtTime(0, out.context.currentTime, 0.01);
      setTimeout(() => out.disconnect(), 200);
    }
    this.out = null;
    if (was) this.listeners.forEach((fn) => fn(null));
  }

  setBpm(bpm: number): void {
    this.bpm = bpm;
  }

  /** Volume du clic, 0 pour le couper. */
  setClick(volume: number): void {
    this.click = volume;
  }

  private pump(): void {
    if (!this.running || this.ending) return;
    const ctx = getAudioContext();
    const meter = meterOf(this.style);
    const perBar = stepsPerBar(meter);
    const perBeat = perBar / beatsPerBar(meter);
    while (this.nextTime < ctx.currentTime + LOOKAHEAD_S) {
      const pos = positionOf(this.step, perBar, this.barCount, this.loop);
      if (!pos) {
        const t = setTimeout(() => this.stop(), Math.max(0, (this.nextTime - ctx.currentTime) * 1000));
        this.timers.add(t);
        this.ending = true;
        return;
      }
      if (pos.step % perBeat === 0 && this.out) {
        // Le décompte se fait toujours entendre ; ensuite, le clic suit le réglage.
        const vol = pos.bar < 0 ? Math.max(this.click, 0.6) : this.click;
        if (vol > 0) playClick(ctx, this.nextTime, pos.step === 0 ? 'bar' : 'beat', vol, this.out);
      }
      const at = this.nextTime;
      const t = setTimeout(() => {
        this.timers.delete(t);
        this.listeners.forEach((fn) => fn(pos));
      }, Math.max(0, (at - ctx.currentTime) * 1000));
      this.timers.add(t);
      this.step += 1;
      this.nextTime += stepSeconds(this.bpm, meter);
    }
  }
}
