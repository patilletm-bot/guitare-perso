import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router-dom';
import { db } from '../../data/db';
import { MILESTONES } from '../../content/parcours';
import { Icon } from '../../ui/Icon';
import { milestoneState, recommendedMilestone, type MilestoneState } from './lessonProgress';

const STATE_LABEL: Record<MilestoneState, string> = { valide: 'Validé', commence: 'Commencé', nouveau: 'À découvrir' };

export function useLessonProgressMap() {
  const rows = useLiveQuery(() => db.lessonProgress.toArray(), []) ?? [];
  return new Map(rows.map((r) => [r.lessonId, r]));
}

export function ParcoursPage() {
  const progress = useLessonProgressMap();
  const recommended = recommendedMilestone(progress);
  const validated = MILESTONES.filter((m) => milestoneState(m, progress) === 'valide').length;
  return (
    <>
      <div className="path-summary">
        <p><strong>{validated}</strong> jalon{validated > 1 ? 's' : ''} validé{validated > 1 ? 's' : ''} sur {MILESTONES.length}</p>
        <div className="path-bar" aria-hidden="true">{MILESTONES.map((m) => <i key={m.id} className={milestoneState(m, progress)} />)}</div>
      </div>
      <p className="muted">Tous les jalons sont ouverts. L’ordre est une recommandation : saute, reviens, révise librement.</p>
      <ol className="milestones">
        {MILESTONES.map((m) => {
          const state = milestoneState(m, progress);
          return (
            <li key={m.id} className={state}>
              <Link to={`/parcours/${m.id}`} className={`milestone${recommended?.id === m.id ? ' recommended' : ''}`}>
                <span className="num" aria-hidden="true">{state === 'valide' ? <Icon name="check" size={22} /> : m.number}</span>
                <span className="grow">
                  {recommended?.id === m.id && <span className="tag">Recommandé maintenant</span>}
                  <strong className="block">{m.title}</strong>
                  <span className="muted block small">{m.summary}</span>
                  <span className={`state state-${state}`}>
                    {STATE_LABEL[state]} · {m.lessons.length} leçon{m.lessons.length > 1 ? 's' : ''}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </>
  );
}
