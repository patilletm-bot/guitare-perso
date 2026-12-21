import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../data/db';
import { useSettings } from '../../app/useSettings';
import { EXERCISE_CATEGORIES, getExercise } from '../../content/exercises';
import type { PracticeSession } from '../../data/types';
import { BarChart } from './BarChart';
import { lastDays, lastWeeks, minutesByAxis, streaks, summarizeWeek, weeksReached } from './stats';

const KIND_LABELS: Record<PracticeSession['kind'], string> = { 'seance-du-jour': 'Séance du jour', routine: 'Routine', libre: 'Libre' };
const FEELINGS = ['Difficile', 'Laborieux', 'Correct', 'Bien', 'Excellent'];
const dayFmt = new Intl.DateTimeFormat('fr-FR', { weekday: 'short' });
const longDayFmt = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
const shortDateFmt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'numeric' });
const dateTimeFmt = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

function formatDuration(sec: number): string {
  if (sec < 60) return `${Math.round(sec)} s`;
  const m = Math.round(sec / 60);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;
}

function categoryOf(exerciseId: string): string | undefined {
  const cat = getExercise(exerciseId)?.category;
  return EXERCISE_CATEGORIES.find((c) => c.id === cat)?.label;
}

function SessionItem({ s }: { s: PracticeSession }) {
  const [confirm, setConfirm] = useState(false);
  return (
    <li className="history-item">
      <div className="grow">
        <strong>{s.focus}</strong>
        <span className="muted block small">
          {dateTimeFmt.format(new Date(s.startedAt))} · {formatDuration(s.durationSec)} · {KIND_LABELS[s.kind]}
          {s.feeling && ` · ${FEELINGS[s.feeling - 1]}`}
        </span>
        {s.steps.length > 0 && <span className="muted block small">{s.steps.filter((x) => x.done).map((x) => x.label).join(', ') || 'Aucune étape cochée'}</span>}
        {s.notes && <span className="block small">Notes : {s.notes}</span>}
        {s.nextGoal && <span className="block small">Prochaine fois : {s.nextGoal}</span>}
      </div>
      {confirm ? (
        <span className="row">
          <button type="button" className="btn small danger" onClick={() => void db.sessions.delete(s.id)}>Confirmer</button>
          <button type="button" className="btn small" onClick={() => setConfirm(false)}>Annuler</button>
        </span>
      ) : (
        <button type="button" className="btn small" onClick={() => setConfirm(true)} aria-label={`Supprimer la séance du ${dateTimeFmt.format(new Date(s.startedAt))}`}>Supprimer</button>
      )}
    </li>
  );
}

export function SuiviPage() {
  const settings = useSettings();
  const sessions = useLiveQuery(() => db.sessions.orderBy('startedAt').reverse().toArray(), []);
  const progress = useLiveQuery(() => db.exerciseProgress.toArray(), []) ?? [];
  const songs = useLiveQuery(() => db.songs.where('status').equals('en-cours').toArray(), []) ?? [];
  const [shown, setShown] = useState(20);
  const [now] = useState(() => new Date());
  if (!sessions) return null;

  const week = summarizeWeek(sessions, now);
  const days = lastDays(sessions, now, 7);
  const weeks = lastWeeks(sessions, now, 8);
  const streak = streaks(sessions, now);
  const axes = minutesByAxis(sessions, categoryOf);
  const axisMax = Math.max(1, ...axes.map((a) => a.minutes));
  const tempos = progress.filter((p) => p.bestCleanTempo).sort((a, b) => (b.lastPracticedAt ?? '').localeCompare(a.lastPracticedAt ?? ''));
  const totalMinutes = Math.round(sessions.reduce((a, s) => a + s.durationSec, 0) / 60);

  return (
    <>
      <section className="card" aria-labelledby="regularite">
        <h2 id="regularite">Régularité</h2>
        <div className="stat-tiles">
          <div className="stat-tile"><strong>{week.minutes}</strong><span>min cette semaine (objectif {settings.weeklyGoalMinutes})</span></div>
          <div className="stat-tile"><strong>{streak.daysThisWeek}</strong><span>jour{streak.daysThisWeek > 1 ? 's' : ''} joué{streak.daysThisWeek > 1 ? 's' : ''} cette semaine</span></div>
          <div className="stat-tile"><strong>{streak.current}</strong><span>jour{streak.current > 1 ? 's' : ''} d’affilée</span></div>
          <div className="stat-tile"><strong>{totalMinutes}</strong><span>min au total</span></div>
        </div>
        <p className="muted">
          Meilleure série : {streak.best} jour{streak.best > 1 ? 's' : ''}. Objectif atteint {weeksReached(weeks, settings.weeklyGoalMinutes)} semaine{weeksReached(weeks, settings.weeklyGoalMinutes) > 1 ? 's' : ''} sur les 8 dernières.
          {' '}Une pause ne remet pas tes progrès à zéro : la régularité se lit sur la semaine, pas au jour près.
        </p>
      </section>

      <section className="card">
        <BarChart title="7 derniers jours (minutes)" bars={days} label={(d) => dayFmt.format(d).replace('.', '')} longLabel={(d) => longDayFmt.format(d)} />
        <BarChart
          title="8 dernières semaines (minutes)"
          bars={weeks}
          goal={settings.weeklyGoalMinutes}
          label={(d) => shortDateFmt.format(d)}
          longLabel={(d) => `Semaine du ${longDayFmt.format(d)}`}
        />
      </section>

      {axes.length > 0 && (
        <section className="card" aria-labelledby="axes">
          <h2 id="axes">Par axe de travail</h2>
          <ul className="axis-list">
            {axes.map((a) => (
              <li key={a.axis}>
                <span className="axis-name">{a.axis}</span>
                <span className="axis-track"><span className="axis-fill" style={{ width: `${(a.minutes / axisMax) * 100}%` }} /></span>
                <span className="axis-value">{a.minutes} min</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {tempos.length > 0 && (
        <section className="card" aria-labelledby="tempos">
          <h2 id="tempos">Meilleurs tempos propres</h2>
          <ul className="list">
            {tempos.map((p) => (
              <li key={p.exerciseId}>
                <Link to={`/exercices/${p.exerciseId}`} className="list-item">
                  <span className="grow">{getExercise(p.exerciseId)?.title ?? p.exerciseId}</span>
                  <strong>{p.bestCleanTempo} BPM</strong>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {songs.length > 0 && (
        <section className="card" aria-labelledby="songs-progress">
          <h2 id="songs-progress">Morceaux en cours</h2>
          <ul className="list">
            {songs.map((s) => (
              <li key={s.id}>
                <Link to={`/morceaux/${s.id}`} className="list-item">
                  <span className="grow">{s.title}{s.nextStep && <span className="muted block small">Prochaine étape : {s.nextStep}</span>}</span>
                  <span>{s.progress} %</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="card" aria-labelledby="historique">
        <h2 id="historique">Historique des séances</h2>
        {sessions.length === 0 ? (
          <p className="muted">Aucune séance enregistrée pour l’instant. Lance une séance du jour depuis <Link to="/">Aujourd’hui</Link> ou le <Link to="/outils/minuteur">minuteur</Link>.</p>
        ) : (
          <>
            <ul className="history">
              {sessions.slice(0, shown).map((s) => <SessionItem key={s.id} s={s} />)}
            </ul>
            {sessions.length > shown && (
              <button type="button" className="btn" onClick={() => setShown((n) => n + 20)}>Afficher plus ({sessions.length - shown} restantes)</button>
            )}
          </>
        )}
      </section>
    </>
  );
}
