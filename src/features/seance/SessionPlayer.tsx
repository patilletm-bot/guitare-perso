import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../data/db';
import { getExercise } from '../../content/exercises';
import { BackLink } from '../../ui/BackLink';
import { Ring } from '../../ui/Ring';
import { MetronomeControl } from '../../ui/MetronomeControl';
import { TabView } from '../../ui/TabView';
import { useWakeLock } from '../../platform/wakeLock';
import { playNotes } from '../../audio/pluck';
import type { PracticeSession } from '../../data/types';
import { SongLines } from '../morceaux/SongLines';
import { buildSessionRecord, saveSession, type PlanStep, type SessionPlan } from './plan';

export function formatClock(totalSec: number): string {
  const s = Math.max(0, Math.round(totalSec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

type Phase = 'pret' | 'en-cours' | 'bilan' | 'enregistre';

function ExerciseStep({ step }: { step: PlanStep }) {
  const exercise = getExercise(step.refId);
  if (!exercise) return null;
  return (
    <>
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
    </>
  );
}

function SongStep({ step }: { step: PlanStep }) {
  const song = useLiveQuery(() => db.songs.get(step.refId), [step.refId]);
  const version = useLiveQuery(() => db.songVersions.where('songId').equals(step.refId).filter((v) => v.active).first(), [step.refId]);
  if (!song) return null;
  return (
    <>
      {song.workTempo && (
        <section className="card">
          <MetronomeControl key={song.id} initialBpm={song.workTempo} />
        </section>
      )}
      <section className="card">
        <p className="muted small">
          {song.practice.transpose !== 0 && `Transposé de ${song.practice.transpose > 0 ? '+' : ''}${song.practice.transpose} · `}
          {song.practice.simplify && 'Accords simplifiés (*) · '}
          Défilement, boucle A-B et tempo progressif dans le <Link to={`/morceaux/${song.id}/pratique`}>mode pratique</Link> (quitte la séance).
        </p>
        {version && <SongLines sections={version.sections} transpose={song.practice.transpose} simplify={song.practice.simplify} />}
      </section>
    </>
  );
}

interface Props {
  plan: SessionPlan;
  back: { to: string; label: string };
  startLabel: string;
}

/** Lecteur de séance guidée, commun aux routines et à la séance du jour. */
export function SessionPlayer({ plan: initialPlan, back, startLabel }: Props) {
  const [plan, setPlan] = useState(initialPlan);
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

  const overdue = phase === 'en-cours' && (doneSec[index] ?? 0) >= plan.steps[index]!.minutes * 60;
  useEffect(() => {
    if (overdue && !chimed.current.has(index)) {
      chimed.current.add(index);
      playNotes([76, 83, 88], 0.15, 0.5);
    }
  }, [overdue, index]);

  const step = plan.steps[index]!;
  const elapsed = doneSec[index] ?? 0;
  const remaining = step.minutes * 60 - elapsed;
  const total = doneSec.reduce((a, b) => a + (b ?? 0), 0);
  const plannedMinutes = plan.steps.reduce((a, s) => a + s.minutes, 0);

  function next() {
    setDone((d) => Object.assign([...d], { [index]: true }));
    if (index < plan.steps.length - 1) setIndex(index + 1);
    else setPhase('bilan');
  }

  function adjust(i: number, delta: number) {
    setPlan((p) => ({ ...p, steps: p.steps.map((s, j) => (j === i ? { ...s, minutes: Math.max(1, Math.min(30, s.minutes + delta)) } : s)) }));
  }

  async function save() {
    const session = buildSessionRecord({ plan, startedAt: startedAt.current ?? new Date(), endedAt: new Date(), doneSec, done, feeling, notes, nextGoal });
    await saveSession(db, session);
    setPhase('enregistre');
  }

  if (phase === 'pret') {
    return (
      <>
        <BackLink to={back.to} label={back.label} />
        <h2>{plan.title}</h2>
        <p>{plan.description}</p>
        <ol className="list">
          {plan.steps.map((s, i) => (
            <li key={`${s.refId}-${i}`} className="list-item static">
              <span className="grow">
                {s.label} <span className="muted block">{s.kind === 'morceau' ? `Morceau · ${s.focus}` : s.focus}</span>
              </span>
              <span className="step-minutes">
                <button type="button" className="btn small" onClick={() => adjust(i, -1)} aria-label={`Une minute de moins pour ${s.label}`} disabled={s.minutes <= 1}>−</button>
                <span>{s.minutes} min</span>
                <button type="button" className="btn small" onClick={() => adjust(i, 1)} aria-label={`Une minute de plus pour ${s.label}`} disabled={s.minutes >= 30}>+</button>
              </span>
            </li>
          ))}
        </ol>
        <p className="muted">Total prévu : {plannedMinutes} minutes. Ajuste les durées si tu veux, puis lance.</p>
        <button type="button" className="btn primary big" onClick={() => { startedAt.current = new Date(); setPhase('en-cours'); }}>
          {startLabel}
        </button>
      </>
    );
  }

  if (phase === 'bilan') {
    return (
      <>
        <h2>Bravo, séance terminée</h2>
        <p>Temps de pratique : {formatClock(total)}. Étapes faites : {done.filter(Boolean).length} sur {plan.steps.length}.</p>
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
          <Link to="/suivi" className="btn">Voir le suivi</Link>
        </div>
      </>
    );
  }

  return (
    <article className="routine-player">
      <p className="muted">
        {plan.title} · étape {index + 1} sur {plan.steps.length} · total {formatClock(total)}
      </p>
      <h2>{step.label}</h2>
      <p className="focus">{step.focus}</p>
      <div className="step-bar" aria-hidden="true">
        {plan.steps.map((s, i) => <i key={`${s.refId}-${i}`} className={i === index ? 'current' : done[i] ? 'done' : ''} style={{ flexGrow: s.minutes }} />)}
      </div>
      <Ring className="timer-ring" stroke={5} ratio={elapsed / (step.minutes * 60)}>
        <div className={`timer${remaining <= 0 ? ' over' : ''}`} role="timer" aria-label="Temps restant pour cette étape">
          {remaining > 0 ? formatClock(remaining) : `Temps écoulé +${formatClock(-remaining)}`}
        </div>
      </Ring>
      <div className="row">
        <button type="button" className="btn primary grow" onClick={next}>
          {index < plan.steps.length - 1 ? 'Fait, étape suivante' : 'Fait, terminer'}
        </button>
        <button type="button" className="btn" onClick={() => setPaused((p) => !p)} aria-pressed={paused}>
          {paused ? 'Reprendre' : 'Pause'}
        </button>
      </div>
      {step.kind === 'morceau' ? <SongStep key={index} step={step} /> : <ExerciseStep key={index} step={step} />}
      <section className="card">
        <h3>Étapes</h3>
        <ol className="steps">
          {plan.steps.map((s, i) => (
            <li key={`${s.refId}-${i}`} className={i === index ? 'current' : ''}>
              <label className="check">
                <input type="checkbox" checked={!!done[i]} onChange={(e) => setDone((d) => Object.assign([...d], { [i]: e.target.checked }))} />
                <span>{s.label} · {s.minutes} min</span>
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
