import { useEffect, useRef, useState } from 'react';
import { Metronome } from '../audio/metronome';
import { clampBpm } from '../audio/schedule';
import { Icon } from './Icon';
import { useWakeLock } from '../platform/wakeLock';

interface Props {
  initialBpm: number;
  subdivision?: number;
  beatsPerBar?: number;
  onBpmChange?: (bpm: number) => void;
}

/** Métronome compact intégré aux exercices et routines. */
export function MetronomeControl({ initialBpm, subdivision = 1, beatsPerBar = 4, onBpmChange }: Props) {
  const [bpm, setBpm] = useState(clampBpm(initialBpm));
  const [running, setRunning] = useState(false);
  const [beat, setBeat] = useState<number | null>(null);
  const metro = useRef<Metronome | null>(null);
  useWakeLock(running);

  useEffect(() => {
    const m = new Metronome({ bpm, beatsPerBar, subdivision: 1, accent: true });
    metro.current = m;
    const off = m.onTick((t) => setBeat(Math.floor(t.index) % beatsPerBar));
    return () => {
      off();
      m.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setBpm(clampBpm(initialBpm));
  }, [initialBpm]);

  useEffect(() => {
    metro.current?.update({ bpm });
    onBpmChange?.(bpm);
  }, [bpm, onBpmChange]);

  const toggle = () => {
    const m = metro.current!;
    if (m.running) {
      m.stop();
      setRunning(false);
      setBeat(null);
    } else {
      m.start();
      setRunning(true);
    }
  };

  const change = (d: number) => setBpm((b) => clampBpm(b + d));

  return (
    <div className="metronome" aria-label="Métronome">
      <div className="metronome-row">
        <button type="button" className="btn" onClick={() => change(-5)} aria-label="Tempo moins 5">−5</button>
        <button type="button" className="btn" onClick={() => change(-1)} aria-label="Tempo moins 1">−1</button>
        <output className="bpm" aria-live="polite" aria-label="Tempo">
          <strong>{bpm}</strong> <span>BPM</span>
        </output>
        <button type="button" className="btn" onClick={() => change(1)} aria-label="Tempo plus 1">+1</button>
        <button type="button" className="btn" onClick={() => change(5)} aria-label="Tempo plus 5">+5</button>
      </div>
      <div className="metronome-row">
        <button type="button" className={`btn ${running ? 'danger' : 'primary'} grow`} onClick={toggle} aria-pressed={running}>
          <Icon name={running ? 'pause' : 'play'} /> {running ? 'Arrêter le métronome' : 'Lancer le métronome'}
        </button>
        <div className="beats" aria-hidden="true">
          {Array.from({ length: beatsPerBar }, (_, i) => (
            <span key={i} className={`beat-dot${beat === i ? ' on' : ''}${i === 0 ? ' first' : ''}`} />
          ))}
        </div>
      </div>
      {subdivision > 1 && <p className="muted small">{subdivision === 2 ? 'Deux notes par clic (croches).' : subdivision === 4 ? 'Quatre notes par clic (doubles croches).' : 'Trois notes par clic (triolets).'}</p>}
    </div>
  );
}
