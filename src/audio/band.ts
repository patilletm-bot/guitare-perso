import { getAudioContext } from './context';
import { pluckBuffer } from './pluck';
import { meterOf, positionOf, stepSeconds, stepsPerBar, type GridBar, type Style } from '../features/groupe/grid';
import { PATTERNS, barEvents, countInEvents, type BandEvent } from '../features/groupe/patterns';

const LOOKAHEAD_S = 0.15;

export interface BandVolumes {
  drums: number;
  bass: number;
}

export interface BandPosition {
  /** Mesure en cours (-1 pendant le décompte). */
  bar: number;
  /** Pas dans la mesure. */
  step: number;
}

/**
 * Accompagnement batterie et basse synthétisées, calé sur l'horloge audio comme le métronome.
 * Tout est généré en direct : aucun échantillon, aucun réseau.
 */
export class Band {
  private bars: GridBar[] = [];
  private style: Style = 'rock';
  private bpm = 90;
  private loop = true;
  private step = 0;
  private nextTime = 0;
  private worker: Worker | null = null;
  private fallback: ReturnType<typeof setInterval> | null = null;
  private drums: GainNode | null = null;
  private bassBus: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private barCache = new Map<number, BandEvent[]>();
  private listeners = new Set<(p: BandPosition | null) => void>();
  private timers = new Set<ReturnType<typeof setTimeout>>();
  running = false;

  onPosition(fn: (p: BandPosition | null) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  start(opts: { bars: GridBar[]; style: Style; bpm: number; loop: boolean; volumes: BandVolumes }): void {
    this.stop();
    if (!opts.bars.length) return;
    const ctx = getAudioContext();
    Object.assign(this, { bars: opts.bars, style: opts.style, bpm: opts.bpm, loop: opts.loop });
    this.barCache.clear();
    this.drums = ctx.createGain();
    this.bassBus = ctx.createGain();
    this.drums.connect(ctx.destination);
    this.bassBus.connect(ctx.destination);
    this.setVolumes(opts.volumes);
    this.noise ??= makeNoise(ctx);
    this.step = 0;
    this.nextTime = ctx.currentTime + 0.12;
    this.running = true;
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
    // Coupe net ce qui était déjà programmé.
    const ctx = this.drums?.context;
    if (ctx) {
      for (const g of [this.drums, this.bassBus]) {
        g?.gain.cancelScheduledValues(ctx.currentTime);
        g?.gain.setTargetAtTime(0, ctx.currentTime, 0.01);
        setTimeout(() => g?.disconnect(), 200);
      }
    }
    this.drums = null;
    this.bassBus = null;
    if (was) this.listeners.forEach((fn) => fn(null));
  }

  setBpm(bpm: number): void {
    this.bpm = bpm;
  }

  setVolumes(v: BandVolumes): void {
    const ctx = this.drums?.context;
    if (!ctx) return;
    this.drums!.gain.setTargetAtTime(v.drums * 0.9, ctx.currentTime, 0.02);
    this.bassBus!.gain.setTargetAtTime(v.bass * 0.9, ctx.currentTime, 0.02);
  }

  private pump(): void {
    if (!this.running) return;
    const ctx = getAudioContext();
    const meter = meterOf(this.style);
    const perBar = stepsPerBar(meter);
    while (this.nextTime < ctx.currentTime + LOOKAHEAD_S) {
      const pos = positionOf(this.step, perBar, this.bars.length, this.loop);
      const dur = stepSeconds(this.bpm, meter);
      if (!pos) {
        const t = setTimeout(() => this.stop(), Math.max(0, (this.nextTime - ctx.currentTime) * 1000));
        this.timers.add(t);
        this.running = false;
        return;
      }
      const events = pos.bar < 0 ? countInEvents(this.style) : this.eventsFor(pos.bar);
      for (const e of events) if (e.step === pos.step) this.play(ctx, e, this.nextTime, dur);
      const at = this.nextTime;
      const t = setTimeout(() => {
        this.timers.delete(t);
        this.listeners.forEach((fn) => fn(pos));
      }, Math.max(0, (at - ctx.currentTime) * 1000));
      this.timers.add(t);
      this.step += 1;
      this.nextTime += dur;
    }
  }

  private eventsFor(bar: number): BandEvent[] {
    let ev = this.barCache.get(bar);
    if (!ev) {
      ev = barEvents(this.style, this.bars[bar]!, 0);
      this.barCache.set(bar, ev);
    }
    return ev;
  }

  private play(ctx: AudioContext, e: BandEvent, t: number, stepDur: number): void {
    if (!this.drums || !this.bassBus || !this.noise) return;
    switch (e.inst) {
      case 'kick': {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.frequency.setValueAtTime(140, t);
        o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
        g.gain.setValueAtTime(e.velocity, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
        o.connect(g).connect(this.drums);
        o.start(t);
        o.stop(t + 0.35);
        break;
      }
      case 'snare': {
        this.noiseHit(ctx, t, 0.18, 1800, e.velocity * 0.7);
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(190, t);
        g.gain.setValueAtTime(e.velocity * 0.4, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
        o.connect(g).connect(this.drums);
        o.start(t);
        o.stop(t + 0.12);
        break;
      }
      case 'hat':
        this.noiseHit(ctx, t, 0.04, 7500, e.velocity * 0.35);
        break;
      case 'count':
        this.noiseHit(ctx, t, 0.03, 3000, e.velocity * 0.6);
        break;
      case 'bass': {
        if (e.midi === undefined) return;
        const src = ctx.createBufferSource();
        src.buffer = pluckBuffer(ctx, e.midi);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 900;
        const g = ctx.createGain();
        const hits = PATTERNS[this.style].bass;
        const i = hits.indexOf(e.step);
        const perBar = stepsPerBar(meterOf(this.style));
        const gap = (i >= 0 && i < hits.length - 1 ? hits[i + 1]! - e.step : perBar - e.step + (hits[0] ?? 0)) * stepDur;
        const end = t + Math.max(0.08, gap * 0.95);
        g.gain.setValueAtTime(e.velocity * 1.6, t);
        g.gain.setValueAtTime(e.velocity * 1.6, end - 0.03);
        g.gain.linearRampToValueAtTime(0, end);
        src.connect(lp).connect(g).connect(this.bassBus);
        src.start(t);
        src.stop(end + 0.01);
        break;
      }
    }
  }

  private noiseHit(ctx: AudioContext, t: number, len: number, highpass: number, vel: number): void {
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = highpass;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vel, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    src.connect(hp).connect(g).connect(this.drums!);
    src.start(t, Math.random() * 0.5);
    src.stop(t + len + 0.01);
  }
}

function makeNoise(ctx: AudioContext): AudioBuffer {
  const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}
