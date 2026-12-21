import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../data/db';
import { getSettings } from '../../data/settings';
import { NotFound } from '../../ui/NotFound';
import { SessionPlayer } from './SessionPlayer';
import { DAILY_DURATIONS, dailyPlan, type DailyDuration, type SessionPlan } from './plan';

/** Séance du jour : le plan est composé une fois à l'ouverture, puis reste stable pendant la séance. */
export function SeancePage() {
  const { minutes = '' } = useParams();
  const duration = Number(minutes) as DailyDuration;
  const valid = DAILY_DURATIONS.includes(duration);
  const [now] = useState(() => new Date());
  const plan = useLiveQuery<SessionPlan | null>(async () => {
    if (!valid) return null;
    const [progress, songs, settings] = await Promise.all([db.exerciseProgress.toArray(), db.songs.toArray(), getSettings(db)]);
    return dailyPlan(duration, { progress, songs, lastSongId: settings.lastSongId, now });
  }, [duration, valid]);
  const [frozen, setFrozen] = useState<SessionPlan | null>(null);
  if (!valid) return <NotFound back="/" />;
  const current = frozen ?? plan;
  if (!current) return <p className="muted">Préparation de la séance…</p>;
  if (!frozen) setFrozen(current);
  return <SessionPlayer plan={current} back={{ to: '/', label: "Aujourd'hui" }} startLabel="Commencer la séance" />;
}
