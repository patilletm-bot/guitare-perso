import { spectrum, spectralResidual, type Spectrum } from '../../audio/fft';
import { detectPitch, rms, toDb } from '../../audio/yin';
import { centsBetween } from '../../music/tuner';
import type { StringResult } from '../../data/types';

/** Bloc audio horodaté (ms), tel que lu sur le micro ou dans un signal de test. */
export interface AudioFrame {
  t: number;
  buf: Float32Array;
}

export interface StringVerdict {
  result: StringResult;
  /** Écart à la note attendue (cents), null si aucune hauteur fiable. */
  cents: number | null;
  /** Confiance de la mesure, de 0 à 1. */
  confidence: number;
  /** Note MIDI entendue (arrondie), si une hauteur a été mesurée. */
  heardMidi: number | null;
}

export interface ListenOptions {
  sampleRate: number;
  expectedMidi: number;
  /** Bruit de fond (dB) issu de l'étalonnage, ou estimé. */
  noiseFloorDb: number;
  /** Délai sans attaque avant de conclure « manquante ». */
  timeoutMs?: number;
  /** Notes des cordes déjà jouées qui peuvent encore sonner : ignorées si elles réapparaissent. */
  ringingMidis?: number[];
}

/** Tolérance pour « juste » dans la vérification d'accord (plus large que l'accordeur : on juge le doigté). */
export const CHORD_CENTS_TOLERANCE = 30;
const CAPTURE_MS = 450;
const FRESH_RATIO_DB = -20;
const LOOKBACK_MS = 80;
const MAX_BIN_HZ = 3000;

function bandEnergy(s: Spectrum, sampleRate: number): number {
  const bins = Math.min(s.mag.length, Math.floor((MAX_BIN_HZ * s.re.length) / sampleRate));
  let e = 0;
  for (let k = 2; k < bins; k++) e += s.mag[k]!;
  return e;
}

function newEnergy(now: Spectrum, before: Spectrum, sampleRate: number): number {
  const bins = Math.min(now.mag.length, Math.floor((MAX_BIN_HZ * now.re.length) / sampleRate));
  let e = 0;
  for (let k = 2; k < bins; k++) e += Math.max(0, now.mag[k]! - 1.5 * before.mag[k]!);
  return e;
}

/**
 * Détecteur d'attaque : une part importante de l'énergie spectrale est nouvelle par rapport
 * à ce qui sonnait 80 ms plus tôt. Fonctionne même si d'autres cordes sonnent encore.
 */
export class OnsetDetector {
  private history: { t: number; s: Spectrum }[] = [];
  constructor(private readonly sampleRate: number) {}

  /** Rend le spectre de référence (avant l'attaque) si ce bloc est une attaque, sinon null. */
  push(t: number, s: Spectrum, levelDb: number, noiseFloorDb: number): Spectrum | null {
    const ref = [...this.history].reverse().find((h) => t - h.t >= LOOKBACK_MS);
    this.history.push({ t, s });
    while (this.history.length > 12) this.history.shift();
    if (!ref || levelDb <= noiseFloorDb + 10) return null;
    const total = bandEnergy(s, this.sampleRate);
    return total > 0 && newEnergy(s, ref.s, this.sampleRate) / total > 0.12 ? ref.s : null;
  }
}

/**
 * Écoute une corde attendue : détecte l'attaque (énergie spectrale nouvelle, même si d'autres cordes sonnent
 * encore), retire les cordes qui sonnaient déjà, puis mesure la hauteur et la tenue de la nouvelle note.
 * Fonction pure pilotée bloc par bloc : testée sur des signaux synthétiques.
 */
export class StringListener {
  private detector: OnsetDetector;
  private start: number | null = null;
  private onset: { t: number; before: Spectrum } | null = null;
  private captured: { t: number; residual: Float32Array; levelDb: number }[] = [];
  private readonly timeoutMs: number;

  constructor(private readonly opts: ListenOptions) {
    this.timeoutMs = opts.timeoutMs ?? 6000;
    this.detector = new OnsetDetector(opts.sampleRate);
  }

  /** Rend un verdict quand la corde est jugée, sinon null. */
  push(frame: AudioFrame): StringVerdict | null {
    if (this.start === null) this.start = frame.t;
    const s = spectrum(frame.buf);
    const levelDb = toDb(rms(frame.buf));

    if (!this.onset) {
      const before = this.detector.push(frame.t, s, levelDb, this.opts.noiseFloorDb);
      if (before) this.onset = { t: frame.t, before };
      if (!this.onset && frame.t - this.start > this.timeoutMs) return { result: 'manquante', cents: null, confidence: 1, heardMidi: null };
      return null;
    }

    const age = frame.t - this.onset.t;
    if (age >= 40) {
      const residual = spectralResidual(s, this.onset.before);
      this.captured.push({ t: age, residual, levelDb });
    }
    if (age < CAPTURE_MS) return null;
    return this.judge();
  }

  private judge(): StringVerdict {
    const { sampleRate, expectedMidi } = this.opts;
    const lo = 440 * 2 ** ((expectedMidi - 6.5 - 69) / 12);
    const hi = 440 * 2 ** ((expectedMidi + 6.5 - 69) / 12);
    const pitched: { freq: number; confidence: number }[] = [];
    const energies: number[] = [];
    // Part du signal qui est vraiment nouvelle (dB) : environ -5 dB pour une corde qui sonne,
    // bien plus bas quand il ne reste que les restes des cordes précédentes.
    const ratios: number[] = [];
    for (const c of this.captured) {
      const e = toDb(rms(c.residual));
      energies.push(e);
      ratios.push(e - c.levelDb);
      if (e - c.levelDb < FRESH_RATIO_DB) continue;
      const p = detectPitch(c.residual, sampleRate, { minFreq: Math.max(50, lo), maxFreq: hi, threshold: 0.2 });
      if (!p || p.confidence < 0.75) continue;
      const m = 69 + 12 * Math.log2(p.freq / 440);
      const remanent = Math.abs(m - expectedMidi) >= 0.5 && (this.opts.ringingMidis ?? []).some((r) => [0, 12, -12].some((o) => Math.abs(m - (r + o)) < 0.5));
      if (!remanent) pitched.push(p);
    }
    const n = this.captured.length;
    // Tenue : énergie nouvelle en fin de fenêtre comparée au début.
    const head = Math.max(...energies.slice(0, Math.max(1, Math.floor(n / 3))));
    const tail = Math.max(...energies.slice(Math.floor((2 * n) / 3)));
    const floor = this.opts.noiseFloorDb;
    // Étouffée : attaque nette puis extinction rapide (plus de 18 dB perdus en moins d'une demi-seconde).
    const clearAttack = head > floor + 15;
    // L'énergie nouvelle s'effondre peu après l'attaque : la corde ne tient pas (les battements
    // des cordes précédentes peuvent ensuite la faire légèrement remonter, sans que ce soit une note).
    const collapsed = Math.min(...ratios.slice(0, Math.max(2, Math.ceil(n * 0.4)))) <= FRESH_RATIO_DB - 5;
    const sustained = !collapsed && head - tail < 18 && tail > floor + 3;

    if (pitched.length >= Math.max(3, n * 0.4)) {
      const freqs = pitched.map((p) => p.freq).sort((a, b) => a - b);
      const freq = freqs[Math.floor(freqs.length / 2)]!;
      const confs = pitched.map((p) => p.confidence).sort((a, b) => a - b);
      const confidence = Math.min(1, (confs[Math.floor(confs.length / 2)]! * pitched.length) / Math.max(pitched.length, n * 0.6));
      const cents = centsBetween(freq, expectedMidi);
      const heardMidi = Math.round(69 + 12 * Math.log2(freq / 440));
      const solid = sustained || pitched.length >= n * 0.6;
      if (!solid && clearAttack) return { result: 'etouffee', cents, confidence: 0.7, heardMidi };
      if (!solid) return { result: 'incertaine', cents, confidence: confidence * 0.5, heardMidi };
      return { result: Math.abs(cents) <= CHORD_CENTS_TOLERANCE ? 'juste' : 'fausse', cents, confidence, heardMidi };
    }
    if (!sustained && clearAttack) return { result: 'etouffee', cents: null, confidence: Math.min(0.95, 0.6 + (head - tail) / 100), heardMidi: null };
    return { result: 'incertaine', cents: null, confidence: pitched.length / Math.max(1, n), heardMidi: null };
  }
}
