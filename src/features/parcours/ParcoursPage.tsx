import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router-dom';
import { db } from '../../data/db';
import { MILESTONES } from '../../content/parcours';
import { milestoneState, recommendedMilestone, type MilestoneState } from './lessonProgress';

const STATE_LABEL: Record<MilestoneState, string> = { valide: '✓ Validé', commence: 'Commencé', nouveau: 'À découvrir' };

export function useLessonProgressMap() {
  const rows = useLiveQuery(() => db.lessonProgress.toArray(), []) ?? [];
  return new Map(rows.map((r) => [r.lessonId, r]));
}

export function ParcoursPage() {
  const progress = useLessonProgressMap();
  const recommended = recommendedMilestone(progress);
  return (
    <>
      <p className="muted">Tous les jalons sont ouverts. L’ordre est une recommandation : saute, reviens, révise librement.</p>
      <ol className="list milestones">
        {MILESTONES.map((m) => {
          const state = milestoneState(m, progress);
          return (
            <li key={m.id}>
              <Link to={`/parcours/${m.id}`} className={`list-item${recommended?.id === m.id ? ' recommended' : ''}`}>
                <span className="num" aria-hidden="true">{m.number}</span>
                <span className="grow">
                  <strong>{m.title}</strong>
                  <span className="muted block">{m.summary}</span>
                  {recommended?.id === m.id && <span className="tag">Recommandé maintenant</span>}
                </span>
                <span className={`state state-${state}`}>{STATE_LABEL[state]}</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </>
  );
}
