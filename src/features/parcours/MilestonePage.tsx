import { useParams, Link } from 'react-router-dom';
import { db } from '../../data/db';
import { getMilestone } from '../../content/parcours';
import { BackLink } from '../../ui/BackLink';
import { useLessonProgressMap } from './ParcoursPage';
import { setMilestoneValidated, testKey } from './lessonProgress';
import { useState } from 'react';
import { NotFound } from '../../ui/NotFound';

export function MilestonePage() {
  const { milestoneId = '' } = useParams();
  const milestone = getMilestone(milestoneId);
  const progress = useLessonProgressMap();
  const [checked, setChecked] = useState<boolean[]>([]);
  if (!milestone) return <NotFound back="/parcours" />;
  const validatedAt = progress.get(testKey(milestone.id))?.testPassedAt;
  const allChecked = milestone.test.every((_, i) => checked[i]);

  return (
    <>
      <BackLink to="/parcours" label="Parcours" />
      <h2>Jalon {milestone.number} · {milestone.title}</h2>
      <p>{milestone.summary}</p>
      <ul className="list">
        {milestone.lessons.map((l) => (
          <li key={l.id}>
            <Link to={`/parcours/lecon/${l.id}`} className="list-item">
              <span className="grow">
                <strong>{l.title}</strong>
                <span className="muted block">{l.objective}</span>
              </span>
              {progress.get(l.id)?.viewedAt && <span className="state state-valide">✓ Vue</span>}
            </Link>
          </li>
        ))}
      </ul>

      <section className="card" aria-labelledby="test-jalon">
        <h3 id="test-jalon">Test du jalon</h3>
        {validatedAt ? (
          <>
            <p className="ok">✓ Validé le {new Date(validatedAt).toLocaleDateString('fr-FR', { dateStyle: 'long' })}.</p>
            <button type="button" className="btn" onClick={() => setMilestoneValidated(db, milestone.id, false)}>
              Retirer la validation
            </button>
          </>
        ) : (
          <>
            <p className="muted">Coche chaque point que tu réussis maintenant, guitare en main. Pas de minuterie, pas de note : juste le critère.</p>
            {milestone.test.map((t, i) => (
              <label key={t} className="check">
                <input type="checkbox" checked={!!checked[i]} onChange={(e) => setChecked((c) => Object.assign([...c], { [i]: e.target.checked }))} />
                <span>{t}</span>
              </label>
            ))}
            <button type="button" className="btn primary" disabled={!allChecked} onClick={() => setMilestoneValidated(db, milestone.id, true)}>
              Valider le jalon
            </button>
            {!allChecked && <p className="muted small">Le bouton s’active quand tous les points sont cochés.</p>}
          </>
        )}
      </section>
    </>
  );
}
