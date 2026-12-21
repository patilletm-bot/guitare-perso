import { Link } from 'react-router-dom';
import type { Diagnosis } from './diagnose';
import { describeStrings } from './diagnose';

/** Diagnostics classés : le plus probable d'abord, chacun avec sa correction et un mini-exercice. */
export function DiagnosisList({ diagnoses }: { diagnoses: Diagnosis[] }) {
  if (!diagnoses.length) return null;
  return (
    <section className="card" aria-labelledby="diagnostics">
      <h3 id="diagnostics">Causes probables, de la plus à la moins probable</h3>
      <ol className="diagnoses">
        {diagnoses.map((d) => (
          <li key={d.id}>
            <strong>{d.title}</strong> <span className="muted">({describeStrings(d)})</span>
            <p>{d.cause}</p>
            <p><strong>Correction :</strong> {d.fix}</p>
            <details>
              <summary>Mini-exercice : {d.mini.title}</summary>
              <ol>{d.mini.steps.map((s) => <li key={s}>{s}</li>)}</ol>
            </details>
            {d.link && <p><Link to={d.link.to}>{d.link.label}</Link></p>}
          </li>
        ))}
      </ol>
    </section>
  );
}
