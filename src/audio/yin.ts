/**
 * Détection de hauteur monophonique par l'algorithme YIN (de Cheveigné et Kawahara, 2002).
 * Fonction pure : testée sur des signaux synthétiques, utilisée en direct sur le micro.
 */

export interface PitchResult {
  /** Fréquence fondamentale estimée, en Hz. */
  freq: number;
  /** Confiance de 0 à 1 : 1 = signal parfaitement périodique. */
  confidence: number;
}

export interface YinOptions {
  threshold?: number;
  minFreq?: number;
  maxFreq?: number;
}

export function rms(buf: Float32Array): number {
  let s = 0;
  for (let i = 0; i < buf.length; i++) s += buf[i]! * buf[i]!;
  return Math.sqrt(s / buf.length);
}

export function toDb(value: number): number {
  return 20 * Math.log10(Math.max(value, 1e-9));
}

export function detectPitch(buf: Float32Array, sampleRate: number, opts: YinOptions = {}): PitchResult | null {
  const threshold = opts.threshold ?? 0.15;
  const minFreq = opts.minFreq ?? 60;
  const maxFreq = opts.maxFreq ?? 1500;
  const maxTau = Math.min(Math.floor(sampleRate / minFreq), Math.floor(buf.length / 2));
  const minTau = Math.max(2, Math.floor(sampleRate / maxFreq));
  const w = buf.length - maxTau;
  if (w < 32 || maxTau <= minTau) return null;

  // 1-2. Fonction de différence.
  const d = new Float32Array(maxTau + 1);
  for (let tau = 1; tau <= maxTau; tau++) {
    let sum = 0;
    for (let i = 0; i < w; i++) {
      const delta = buf[i]! - buf[i + tau]!;
      sum += delta * delta;
    }
    d[tau] = sum;
  }
  // 3. Différence moyenne normalisée cumulée.
  const cmnd = new Float32Array(maxTau + 1);
  cmnd[0] = 1;
  let running = 0;
  for (let tau = 1; tau <= maxTau; tau++) {
    running += d[tau]!;
    cmnd[tau] = running > 0 ? (d[tau]! * tau) / running : 1;
  }
  // 4. Premier creux sous le seuil (sinon le minimum global, avec une confiance faible).
  let tau = -1;
  for (let t = minTau; t <= maxTau; t++) {
    if (cmnd[t]! < threshold) {
      while (t + 1 <= maxTau && cmnd[t + 1]! < cmnd[t]!) t++;
      tau = t;
      break;
    }
  }
  if (tau < 0) {
    let best = minTau;
    for (let t = minTau + 1; t <= maxTau; t++) if (cmnd[t]! < cmnd[best]!) best = t;
    tau = best;
  }
  const confidence = Math.max(0, Math.min(1, 1 - cmnd[tau]!));
  // 5. Interpolation parabolique pour une précision sous l'échantillon.
  let better = tau;
  if (tau > 1 && tau < maxTau) {
    const a = cmnd[tau - 1]!, b = cmnd[tau]!, c = cmnd[tau + 1]!;
    const denom = a + c - 2 * b;
    if (denom !== 0) better = tau + (a - c) / (2 * denom);
  }
  const freq = sampleRate / better;
  if (!Number.isFinite(freq) || freq < minFreq * 0.9 || freq > maxFreq * 1.1) return null;
  return { freq, confidence };
}
