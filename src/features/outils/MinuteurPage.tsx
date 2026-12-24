import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BackLink } from '../../ui/BackLink';
import { db } from '../../data/db';
import type { PracticeSession } from '../../data/types';
import { playChime } from '../../audio/metronome';
import { Icon } from '../../ui/Icon';
import { Ring } from '../../ui/Ring';
import { useWakeLock } from '../../platform/wakeLock';
import { formatClock } from '../seance/SessionPlayer';
import { saveFreeSession } from '../seance/plan';

const PRESETS = [0, 5, 10, 15, 20, 30] as const;

/** Minuteur de pratique libre : chronomètre ou compte à rebours, enregistrable comme séance. */
export function MinuteurPage() {
  const [target, setTarget] = useState<number>(0);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [focus, setFocus] = useState('');
  const [notes, setNotes] = useState('');
  const [feeling, setFeeling] = useState<PracticeSession['feeling']>(null);
  const [saved, setSaved] = useState<number | null>(null);
  const startedAt = useRef<Date | null>(null);
  const last = useRef(0);
  const chimed = useRef(false);
  useWakeLock(running);

  useEffect(() => {
    if (!running) return;
    last.current = performance.now();
    const t = setInterval(() => {
      const now = performance.now();
      const delta = (now - last.current) / 1000;
      last.current = now;
      setElapsed((e) => e + delta);
    }, 250);
    return () => clearInterval(t);
  }, [running]);

  const over = target > 0 && elapsed >= target * 60;
  useEffect(() => {
    if (!over) chimed.current = false;
    else if (!chimed.current) {
      chimed.current = true;
      playChime();
    }
  }, [over]);

  function toggle() {
    if (!startedAt.current) startedAt.current = new Date();
    setSaved(null);
    setRunning((r) => !r);
  }

  function reset() {
    setRunning(false);
    setElapsed(0);
    startedAt.current = null;
    chimed.current = false;
  }

  async function save() {
    setRunning(false);
    await saveFreeSession(db, { startedAt: startedAt.current ?? new Date(), durationSec: elapsed, focus, feeling, notes });
    setSaved(elapsed);
    setElapsed(0);
    setNotes('');
    setFeeling(null);
    startedAt.current = null;
    chimed.current = false;
  }

  const display = target > 0 ? (over ? `+${formatClock(elapsed - target * 60)}` : formatClock(target * 60 - elapsed)) : formatClock(elapsed);

  return (
    <>
      <BackLink to="/outils" label="Outils" />
      <h2>Minuteur</h2>
      <fieldset className="segmented">
        <legend>Durée</legend>
        {PRESETS.map((p) => (
          <label key={p} className="segment">
            <input type="radio" name="preset" checked={target === p} onChange={() => setTarget(p)} />
            <span>{p === 0 ? 'Chrono libre' : `${p} min`}</span>
          </label>
        ))}
      </fieldset>
      <section className="card">
        <Ring className="timer-ring" stroke={5} ratio={target > 0 ? elapsed / (target * 60) : (elapsed % 60) / 60}>
          <div className={`timer${over ? ' over' : ''}`} role="timer" aria-label={target > 0 ? 'Temps restant' : 'Temps écoulé'}>
            {display}
          </div>
        </Ring>
        {over && <p className="ok">Durée atteinte. Tu peux continuer ou enregistrer.</p>}
        <div className="row">
          <button type="button" className={`btn big grow ${running ? '' : 'primary'}`} onClick={toggle} aria-pressed={running}>
            <Icon name={running ? 'pause' : 'play'} size={22} /> {running ? 'Pause' : elapsed > 0 ? 'Reprendre' : 'Démarrer'}
          </button>
          <button type="button" className="btn big" onClick={reset} disabled={elapsed === 0}>Remettre à zéro</button>
        </div>
      </section>
      <section className="card" aria-labelledby="save-free">
        <h3 id="save-free">Enregistrer en séance libre</h3>
        <div className="field">
          <label htmlFor="free-focus">Ce que tu as travaillé</label>
          <input id="free-focus" type="text" value={focus} onChange={(e) => setFocus(e.target.value)} placeholder="Par exemple : impro en La mineur" />
        </div>
        <fieldset className="segmented">
          <legend>Ressenti (facultatif)</legend>
          {([1, 2, 3, 4, 5] as const).map((n) => (
            <label key={n} className="segment">
              <input type="radio" name="free-feeling" checked={feeling === n} onChange={() => setFeeling(n)} />
              <span>{['Difficile', 'Laborieux', 'Correct', 'Bien', 'Excellent'][n - 1]}</span>
            </label>
          ))}
        </fieldset>
        <div className="field">
          <label htmlFor="free-notes">Notes</label>
          <textarea id="free-notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
        <button type="button" className="btn primary" onClick={save} disabled={elapsed < 1}>
          Enregistrer {elapsed >= 1 ? formatClock(elapsed) : ''}
        </button>
        {elapsed < 1 && saved === null && <p className="muted small">Lance le minuteur pour pouvoir enregistrer.</p>}
        {saved !== null && (
          <p role="status" className="ok">
            Séance libre de {formatClock(saved)} enregistrée. <Link to="/suivi">Voir le suivi</Link>
          </p>
        )}
      </section>
    </>
  );
}
