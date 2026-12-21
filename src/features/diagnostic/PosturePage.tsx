import { useState } from 'react';
import { BackLink } from '../../ui/BackLink';
import { POSTURE } from './posture';

/** Auto-vérifications : on répond en se regardant (miroir ou caméra), la correction s'affiche pour chaque « non ». */
export function PosturePage() {
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const all = POSTURE.flatMap((s) => s.items);
  const answered = all.filter((i) => answers[i.id] !== undefined).length;
  const toFix = all.filter((i) => answers[i.id] === false);

  return (
    <>
      <BackLink to="/outils/diagnostic" label="Vérifier mon jeu" />
      <h2>Auto-vérification de posture</h2>
      <p className="muted">Guitare en main, regarde-toi dans un miroir et réponds honnêtement. Rien n’est noté : c’est pour toi.</p>
      {POSTURE.map((section) => (
        <section key={section.id} className="card" aria-labelledby={`posture-${section.id}`}>
          <h3 id={`posture-${section.id}`}>{section.title}</h3>
          <ul className="posture-list">
            {section.items.map((item) => (
              <li key={item.id}>
                <p>{item.question}</p>
                <div className="segmented compact" role="radiogroup" aria-label={item.question}>
                  <label className="segment">
                    <input type="radio" name={item.id} checked={answers[item.id] === true} onChange={() => setAnswers((a) => ({ ...a, [item.id]: true }))} />
                    <span>Oui</span>
                  </label>
                  <label className="segment">
                    <input type="radio" name={item.id} checked={answers[item.id] === false} onChange={() => setAnswers((a) => ({ ...a, [item.id]: false }))} />
                    <span>Non</span>
                  </label>
                </div>
                {answers[item.id] === false && <p className="fix">{item.fix}</p>}
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p role="status" className={toFix.length ? 'warn' : answered === all.length ? 'ok' : 'muted'}>
        {answered === all.length
          ? toFix.length
            ? `${toFix.length} point${toFix.length > 1 ? 's' : ''} à corriger : commence par le premier, un seul à la fois.`
            : 'Tout est en place.'
          : `${answered} réponse${answered > 1 ? 's' : ''} sur ${all.length}.`}
      </p>
      <button type="button" className="btn" onClick={() => setAnswers({})} disabled={answered === 0}>Recommencer</button>
    </>
  );
}
