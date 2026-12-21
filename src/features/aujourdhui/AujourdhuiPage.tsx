import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router-dom';
import { db } from '../../data/db';
import { useSettings } from '../../app/useSettings';
import { startOfWeek, summarizeWeek } from '../suivi/stats';
import { DAILY_DURATIONS } from '../seance/plan';
import { ROUTINES } from '../../content/routines';
import { getExercise } from '../../content/exercises';

function Meter({ label, value, goal, unit }: { label: string; value: number; goal: number; unit: string }) {
  const ratio = goal > 0 ? Math.min(1, value / goal) : 0;
  return (
    <div className="meter">
      <div className="meter-head">
        <span>{label}</span>
        <strong>
          {value} / {goal} {unit}
        </strong>
      </div>
      <div className="meter-track" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={goal} aria-valuenow={value}>
        <div className="meter-fill" style={{ width: `${ratio * 100}%` }} />
      </div>
    </div>
  );
}

export function AujourdhuiPage() {
  const settings = useSettings();
  const weekStart = startOfWeek(new Date()).toISOString();
  const sessions = useLiveQuery(() => db.sessions.where('startedAt').aboveOrEqual(weekStart).toArray(), [weekStart]) ?? [];
  const week = summarizeWeek(sessions);
  const lastExercise = settings.lastExerciseId ? getExercise(settings.lastExerciseId) : undefined;
  const lastSong = useLiveQuery(() => (settings.lastSongId ? db.songs.get(settings.lastSongId) : undefined), [settings.lastSongId]);

  return (
    <>
      <section className="card" aria-labelledby="seance-jour">
        <h2 id="seance-jour">Séance du jour</h2>
        <p className="muted">Composée pour toi : échauffement, exercices à revoir, puis ton morceau.</p>
        <div className="row daily-buttons">
          {DAILY_DURATIONS.map((m) => (
            <Link key={m} to={`/seance/${m}`} className="btn primary big grow" aria-label={`Séance du jour de ${m} minutes`}>
              {m} min
            </Link>
          ))}
        </div>
      </section>
      <section className="card" aria-labelledby="semaine">
        <h2 id="semaine">Cette semaine</h2>
        <Meter label="Minutes de pratique" value={week.minutes} goal={settings.weeklyGoalMinutes} unit="min" />
        <Meter label="Séances" value={week.sessions} goal={settings.weeklyGoalSessions} unit="" />
        <p className="muted">
          Objectif modifiable dans les <Link to="/reglages">Réglages</Link>. Un jour sans guitare ne casse rien : seule la semaine compte.
        </p>
        <Link to="/suivi" className="btn">Voir le suivi et l’historique</Link>
      </section>
      <section className="card" aria-labelledby="routines-jour">
        <h2 id="routines-jour">Routines et reprises</h2>
        <div className="stack">
          {ROUTINES.map((r) => (
            <Link key={r.id} to={`/exercices/routine/${r.id}`} className="btn big">
              {r.title}
            </Link>
          ))}
          {lastSong && (
            <Link to={`/morceaux/${lastSong.id}/pratique`} className="btn">
              Reprendre le morceau : {lastSong.title}
            </Link>
          )}
          {lastExercise && (
            <Link to={`/exercices/${lastExercise.id}`} className="btn">
              Reprendre : {lastExercise.title}
            </Link>
          )}
          <Link to="/outils/minuteur" className="btn">Pratique libre avec le minuteur</Link>
        </div>
      </section>
    </>
  );
}
