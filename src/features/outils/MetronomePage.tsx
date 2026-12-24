import { useEffect, useRef, useState } from 'react';
import { BackLink } from '../../ui/BackLink';
import { Metronome } from '../../audio/metronome';
import { MAX_BPM, MIN_BPM, clampBpm, tapTempo } from '../../audio/schedule';
import { Icon } from '../../ui/Icon';
import { useWakeLock } from '../../platform/wakeLock';

export const SIGNATURES = [
  { id: '2/4', beatsPerBar: 2, compound: false },
  { id: '3/4', beatsPerBar: 3, compound: false },
  { id: '4/4', beatsPerBar: 4, compound: false },
  // 6/8 : deux temps pointés, chacun divisé en trois croches.
  { id: '6/8', beatsPerBar: 2, compound: true },
] as const;

export const SUBDIVISIONS = [
  { value: 1, label: 'Noires' },
  { value: 2, label: 'Croches' },
  { value: 3, label: 'Triolets' },
  { value: 4, label: 'Doubles croches' },
] as const;

export function MetronomePage() {
  const [bpm, setBpm] = useState(80);
  const [signature, setSignature] = useState<(typeof SIGNATURES)[number]['id']>('4/4');
  const [subdivision, setSubdivision] = useState(1);
  const [accent, setAccent] = useState(true);
  const [running, setRunning] = useState(false);
  const [tick, setTick] = useState<{ beat: number; sub: number } | null>(null);
  const taps = useRef<number[]>([]);
  const metro = useRef<Metronome | null>(null);
  const sig = SIGNATURES.find((s) => s.id === signature)!;
  const effectiveSub = sig.compound ? 3 : subdivision;
  useWakeLock(running);

  useEffect(() => {
    const m = new Metronome({ bpm, beatsPerBar: sig.beatsPerBar, subdivision: effectiveSub, accent });
    metro.current = m;
    return () => m.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const m = metro.current;
    if (!m) return;
    return m.onTick((t) => {
      const beat = Math.floor(t.index / effectiveSub) % sig.beatsPerBar;
      setTick({ beat, sub: t.index % effectiveSub });
    });
  }, [effectiveSub, sig.beatsPerBar]);

  useEffect(() => metro.current?.update({ bpm }), [bpm]);
  useEffect(() => metro.current?.update({ beatsPerBar: sig.beatsPerBar, subdivision: effectiveSub, accent }), [sig.beatsPerBar, effectiveSub, accent]);

  function toggle() {
    const m = metro.current!;
    if (m.running) {
      m.stop();
      setRunning(false);
      setTick(null);
    } else {
      m.start();
      setRunning(true);
    }
  }

  function tap() {
    const now = performance.now();
    taps.current = [...taps.current.filter((t) => now - t < 8000), now].slice(-8);
    const result = tapTempo(taps.current);
    if (result !== null) setBpm(result);
  }

  const change = (d: number) => setBpm((b) => clampBpm(b + d));

  return (
    <>
      <BackLink to="/outils" label="Outils" />
      <h2>Métronome</h2>
      <section className="card metronome metronome-page" aria-label="Métronome">
        <div className="metronome-row">
          <button type="button" className="btn" onClick={() => change(-5)} aria-label="Tempo moins 5">−5</button>
          <button type="button" className="btn" onClick={() => change(-1)} aria-label="Tempo moins 1">−1</button>
          <output className="bpm" aria-live="polite" aria-label="Tempo">
            <strong>{bpm}</strong> <span>BPM</span>
          </output>
          <button type="button" className="btn" onClick={() => change(1)} aria-label="Tempo plus 1">+1</button>
          <button type="button" className="btn" onClick={() => change(5)} aria-label="Tempo plus 5">+5</button>
        </div>
        <div className="field">
          <label htmlFor="bpm-range">Tempo</label>
          <input id="bpm-range" type="range" min={MIN_BPM} max={MAX_BPM} value={bpm} onChange={(e) => setBpm(clampBpm(Number(e.target.value)))} />
        </div>
        <div className="big-beats" aria-hidden="true">
          {Array.from({ length: sig.beatsPerBar }, (_, i) => (
            <span key={i} className={`big-beat${tick?.beat === i ? ' on' : ''}${i === 0 && accent ? ' first' : ''}`}>
              {i + 1}
            </span>
          ))}
        </div>
        <div className="row">
          <button type="button" className={`btn big grow ${running ? 'danger' : 'primary'}`} onClick={toggle} aria-pressed={running}>
            <Icon name={running ? 'pause' : 'play'} size={22} /> {running ? 'Arrêter' : 'Démarrer'}
          </button>
          <button type="button" className="btn big" onClick={tap}>Taper le tempo</button>
        </div>
        <p className="muted small">Taper le tempo : appuie au moins deux fois en rythme, le tempo se règle sur la moyenne de tes derniers appuis.</p>
      </section>
      <section className="card">
        <fieldset className="segmented">
          <legend>Mesure</legend>
          {SIGNATURES.map((s) => (
            <label key={s.id} className="segment">
              <input type="radio" name="signature" checked={signature === s.id} onChange={() => setSignature(s.id)} />
              <span>{s.id}</span>
            </label>
          ))}
        </fieldset>
        {sig.compound ? (
          <p className="muted">En 6/8, le tempo compte les deux temps pointés de la mesure ; chaque temps est divisé en trois croches.</p>
        ) : (
          <fieldset className="segmented">
            <legend>Subdivision</legend>
            {SUBDIVISIONS.map((s) => (
              <label key={s.value} className="segment">
                <input type="radio" name="subdivision" checked={subdivision === s.value} onChange={() => setSubdivision(s.value)} />
                <span>{s.label}</span>
              </label>
            ))}
          </fieldset>
        )}
        <label className="check switch">
          <input type="checkbox" checked={accent} onChange={(e) => setAccent(e.target.checked)} />
          <span>Accentuer le premier temps</span>
        </label>
      </section>
    </>
  );
}
