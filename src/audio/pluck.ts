
/**
 * Corde pincée synthétisée (Karplus-Strong). Sert uniquement à fabriquer des signaux de test
 * pour la détection de hauteur : l’appli ne joue aucun son d’instrument.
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
