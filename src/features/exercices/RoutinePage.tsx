import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { db } from '../../data/db';
import { getRoutine } from '../../content/routines';
import { getExercise } from '../../content/exercises';
import { BackLink } from '../../ui/BackLink';
import { MetronomeControl } from '../../ui/MetronomeControl';
import { NotFound } from '../../ui/NotFound';
import { TabView } from '../../ui/TabView';
import { useWakeLock } from '../../platform/wakeLock';
import { playNotes } from '../../audio/pluck';
import type { PracticeSession } from '../../data/types';
import { buildRoutineSession, saveRoutineSession } from './routineSession';

export function formatClock(totalSec: number): string {
  const s = Math.max(0, Math.round(totalSec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

type Phase = 'pret' | 'en-cours' | 'bilan' | 'enregistre';

export function RoutinePage() {
  const { routineId = '' } = useParams();
  const routine = getRoutine(routineId);
  const [phase, setPhase] = useState<Phase>('pret');
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [doneSec, setDoneSec] = useState<number[]>([]);
  const [done, setDone] = useState<boolean[]>([]);
  const [feeling, setFeeling] = useState<PracticeSession['feeling']>(null);
  const [notes, setNotes] = useState('');
  const [nextGoal, setNextGoal] = useState('');
  const startedAt = useRef<Date | null>(null);
  const lastTick = useRef<number>(0);
  const chimed = useRef<Set<number>>(new Set());
  useWakeLock(phase === 'en-cours' && !paused);

  useEffect(() => {
    if (phase !== 'en-cours' || paused) return;
    lastTick.current = performance.now();
    const t = setInterval(() => {
      const now = performance.now();
      const delta = (now - lastTick.current) / 1000;
      lastTick.current = now;
      setDoneSec((d) => Object.assign([...d], { [index]: (d[index] ?? 0) + delta }));
    }, 250);
    return () => clearInterval(t);
  }, [phase, paused, index]);

  const overdue = !!routine && phase === 'en-cours' && (doneSec[index] ?? 0) >= routine.steps[index]!.minutes * 60;
  useEffect(() => {
    if (overdue && !chimed.current.has(index)) {
      chimed.current.add(index);
      playNotes([76, 83, 88], 0.15, 0.5);
    }
  }, [overdue, index]);

  if (!routine) return <NotFound back="/exercices" />;
  const step = routine.steps[index]!;
  const exercise = getExercise(step.exerciseId)!;
  const elapsed = doneSec[index] ?? 0;
  const remaining = step.minutes * 60 - elapsed;

  const total = doneSec.reduce((a, b) => a + (b ?? 0), 0);

  function next() {
    setDone((d) => Object.assign([...d], { [index]: true }));
    if (index < routine!.steps.length - 1) setIndex(index + 1);
    else setPhase('bilan');
  }

  async function save() {
    const session = buildRoutineSession({ routine: routine!, startedAt: startedAt.current ?? new Date(), endedAt: new Date(), doneSec, done, feeling, notes, nextGoal });
    await saveRoutineSession(db, session);
    setPhase('enregistre');
  }

  if (phase === 'pret') {
    return (
      <>
        <BackLink to="/exercices" label="Exercices" />
        <h2>{routine.title}</h2>
        <p>{routine.description}</p>
        <ol className="list">
          {routine.steps.map((s) => (
            <li key={s.exerciseId} className="list-item static">
              <span className="grow">{getExercise(s.exerciseId)?.title} <span className="muted block">{s.focus}</span></span>
              <span className="muted">{s.minutes} min</span>
            </li>
          ))}
        </ol>
        <button type="button" className="btn primary big" onClick={() => { startedAt.current = new Date(); setPhase('en-cours'); }}>
          Commencer la routine
        </button>
      </>
    );
  }

  if (phase === 'bilan') {
    return (
      <>
        <h2>Bravo, routine terminée</h2>
        <p>Temps de pratique : {formatClock(total)}. Étapes faites : {done.filter(Boolean).length} sur {routine.steps.length}.</p>
        <section className="card">
          <fieldset className="segmented">
            <legend>Ressenti (facultatif)</legend>
            {([1, 2, 3, 4, 5] as const).map((n) => (
              <label key={n} className="segment">
                <input type="radio" name="feeling" checked={feeling === n} onChange={() => setFeeling(n)} />
                <span>{['Difficile', 'Laborieux', 'Correct', 'Bien', 'Excellent'][n - 1]}</span>
              </label>
            ))}
          </fieldset>
          <div className="field">
            <label htmlFor="notes">Notes</label>
            <textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
          </div>
          <div className="field">
            <label htmlFor="next-goal">Objectif pour la prochaine fois</label>
            <input id="next-goal" type="text" value={nextGoal} onChange={(e) => setNextGoal(e.target.value)} placeholder="Par exemple : chromatique propre à 70 BPM" />
          </div>
          <button type="button" className="btn primary big" onClick={save}>Enregistrer la séance</button>
        </section>
      </>
    );
  }

  if (phase === 'enregistre') {
    return (
      <>
        <h2>Séance enregistrée</h2>
        <p role="status" className="ok">{formatClock(total)} de pratique ajoutées à ta semaine.</p>
        <div className="row">
          <Link to="/" className="btn primary">Voir ma semaine</Link>
          <Link to="/exercices" className="btn">Retour aux exercices</Link>
        </div>
      </>
    );
  }

  return (
    <article className="routine-player">
      <p className="muted">
        {routine.title} · étape {index + 1} sur {routine.steps.length} · total {formatClock(total)}
      </p>
      <h2>{exercise.title}</h2>
      <p className="focus">{step.focus}</p>
      <div className={`timer${remaining <= 0 ? ' over' : ''}`} role="timer" aria-label="Temps restant pour cette étape">
        {remaining > 0 ? formatClock(remaining) : `Temps écoulé +${formatClock(-remaining)}`}
      </div>
      <div className="row">
        <button type="button" className="btn primary grow" onClick={next}>
          {index < routine.steps.length - 1 ? 'Fait, étape suivante' : 'Fait, terminer'}
        </button>
        <button type="button" className="btn" onClick={() => setPaused((p) => !p)} aria-pressed={paused}>
          {paused ? 'Reprendre' : 'Pause'}
        </button>
      </div>
      {exercise.startTempo && (
        <section className="card">
          <MetronomeControl key={exercise.id} initialBpm={exercise.startTempo} subdivision={exercise.subdivision} />
        </section>
      )}
      <section className="card">
        <ol>{exercise.instructions.map((s) => <li key={s}>{s}</li>)}</ol>
        {exercise.tab && <TabView text={exercise.tab} />}
        <p><strong>Critère :</strong> {exercise.criterion}</p>
      </section>
      <section className="card">
        <h3>Étapes</h3>
        <ol className="steps">
          {routine.steps.map((s, i) => (
            <li key={s.exerciseId} className={i === index ? 'current' : ''}>
              <label className="check">
                <input type="checkbox" checked={!!done[i]} onChange={(e) => setDone((d) => Object.assign([...d], { [i]: e.target.checked }))} />
                <span>{getExercise(s.exerciseId)?.title} · {s.minutes} min</span>
              </label>
              {i !== index && (
                <button type="button" className="btn small" onClick={() => setIndex(i)}>Aller</button>
              )}
            </li>
          ))}
        </ol>
        <button type="button" className="btn" onClick={() => setPhase('bilan')}>Terminer maintenant</button>
      </section>
    </article>
  );
}
