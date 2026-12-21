import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router-dom';
import { db } from '../../data/db';
import { useSettings } from '../../app/useSettings';
import { startOfWeek, summarizeWeek } from '../suivi/stats';
import { Upcoming } from '../../app/Upcoming';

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

  return (
    <>
      <section className="card" aria-labelledby="semaine">
        <h2 id="semaine">Cette semaine</h2>
        <Meter label="Minutes de pratique" value={week.minutes} goal={settings.weeklyGoalMinutes} unit="min" />
        <Meter label="Séances" value={week.sessions} goal={settings.weeklyGoalSessions} unit="" />
        <p className="muted">
          Objectif modifiable dans les <Link to="/reglages">Réglages</Link>. Un jour sans guitare ne casse rien : seule la semaine compte.
        </p>
      </section>
      <Upcoming
        step={2}
        items={['Séance du jour en un appui : 7, 15 ou 25 minutes.', 'Reprise immédiate du dernier morceau et du dernier exercice.']}
      />
    </>
  );
}
