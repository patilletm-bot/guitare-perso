import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../../data/db';
import { EXERCISES, EXERCISE_CATEGORIES, type ExerciseCategory } from '../../content/exercises';
import { ROUTINES } from '../../content/routines';
import { Icon, type IconName } from '../../ui/Icon';
import { TONES, type Tone } from '../../ui/tones';
import { suggestExercises } from './progress';

const CATEGORY_LOOK: Record<ExerciseCategory, { icon: IconName; tone: Tone }> = {
  echauffement: { icon: 'flame', tone: 'fiesta' },
  'main-gauche': { icon: 'fretboard', tone: 'surf' },
  'main-droite': { icon: 'hand', tone: 'daphne' },
  rythme: { icon: 'metronome', tone: 'butter' },
  electrique: { icon: 'bolt', tone: 'cream' },
  expressivite: { icon: 'heart', tone: 'shell' },
};

function CategoryThumb({ category }: { category: ExerciseCategory }) {
  const { icon, tone } = CATEGORY_LOOK[category];
  return <span className="thumb" data-tone={tone}><Icon name={icon} size={24} /></span>;
}

export function ExercicesPage() {
  const [filter, setFilter] = useState<ExerciseCategory | 'tous'>('tous');
  const progress = useLiveQuery(() => db.exerciseProgress.toArray(), []) ?? [];
  const byId = new Map(progress.map((p) => [p.exerciseId, p]));
  const suggestions = suggestExercises(progress, new Date(), 3);
  const shown = EXERCISES.filter((e) => filter === 'tous' || e.category === filter);

  return (
    <>
      <section aria-labelledby="routines">
        <h2 id="routines">Routines guidées</h2>
        <ul className="shelf">
          {ROUTINES.map((r, i) => (
            <li key={r.id}>
              <Link to={`/exercices/routine/${r.id}`} className="routine-tile large" data-tone={TONES[(i + 1) % TONES.length]}>
                <strong>{r.title}</strong>
                <span>{r.description}</span>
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
                  <CategoryThumb category={e.category} />
                  <span className="grow">{e.title}</span>
                  <span className="muted">{e.durationMin} min</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <h2>Tous les exercices</h2>
      <div className="chips scroll" role="group" aria-label="Filtrer par catégorie">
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
                <CategoryThumb category={e.category} />
                <span className="grow">
                  <strong>{e.title}</strong>
                  <span className="muted block small">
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
