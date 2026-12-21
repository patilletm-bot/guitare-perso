import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../../data/db';
import { EXERCISES, EXERCISE_CATEGORIES, type ExerciseCategory } from '../../content/exercises';
import { ROUTINES } from '../../content/routines';
import { suggestExercises } from './progress';

export function ExercicesPage() {
  const [filter, setFilter] = useState<ExerciseCategory | 'tous'>('tous');
  const progress = useLiveQuery(() => db.exerciseProgress.toArray(), []) ?? [];
  const byId = new Map(progress.map((p) => [p.exerciseId, p]));
  const suggestions = suggestExercises(progress, new Date(), 3);
  const shown = EXERCISES.filter((e) => filter === 'tous' || e.category === filter);

  return (
    <>
      <section className="card" aria-labelledby="routines">
        <h2 id="routines">Routines guidées</h2>
        <ul className="list">
          {ROUTINES.map((r) => (
            <li key={r.id}>
              <Link to={`/exercices/routine/${r.id}`} className="list-item">
                <span className="grow">
                  <strong>{r.title}</strong>
                  <span className="muted block">{r.description}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {suggestions.length > 0 && (
        <section className="card" aria-labelledby="suggestion">
          <h2 id="suggestion">Suggestion du jour</h2>
          <p className="muted small">D’abord les exercices à revoir, en commençant par ceux qui n’étaient pas propres la dernière fois ; sinon, des exercices pas encore essayés.</p>
          <ul className="list">
            {suggestions.map((e) => (
              <li key={e.id}>
                <Link to={`/exercices/${e.id}`} className="list-item">
                  <span className="grow">{e.title}</span>
                  <span className="muted">{e.durationMin} min</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <h2>Tous les exercices</h2>
      <div className="chips" role="group" aria-label="Filtrer par catégorie">
        {[{ id: 'tous' as const, label: 'Tous' }, ...EXERCISE_CATEGORIES].map((c) => (
          <button key={c.id} type="button" className={`chip${filter === c.id ? ' on' : ''}`} aria-pressed={filter === c.id} onClick={() => setFilter(c.id)}>
            {c.label}
          </button>
        ))}
      </div>
      <ul className="list">
        {shown.map((e) => {
          const p = byId.get(e.id);
          return (
            <li key={e.id}>
              <Link to={`/exercices/${e.id}`} className="list-item">
                <span className="grow">
                  <strong>{e.title}</strong>
                  <span className="muted block">
                    {EXERCISE_CATEGORIES.find((c) => c.id === e.category)?.label} · {e.durationMin} min
                    {e.startTempo ? ` · ${e.startTempo} → ${e.targetTempo} BPM` : ''}
                  </span>
                </span>
                {p && <span className="muted small">{p.practiceCount}×{p.bestCleanTempo ? ` · ${p.bestCleanTempo} BPM` : ''}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
