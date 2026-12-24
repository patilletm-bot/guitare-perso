import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router-dom';
import { db } from '../../data/db';
import { getChord } from '../../content/chords';
import { BackLink } from '../../ui/BackLink';
import { Icon } from '../../ui/Icon';
import { useSettings } from '../../app/useSettings';
import { RESULT_LABELS } from './checks';

const QUICK = ['A', 'D', 'E', 'Am', 'Em', 'Bm7', 'G', 'C', 'F-petit'];
const dateFmt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export function DiagnosticPage() {
  const settings = useSettings();
  const checks = useLiveQuery(() => db.checks.orderBy('at').reverse().limit(10).toArray(), []) ?? [];
  const cal = settings.calibration;

  return (
    <>
      <BackLink to="/outils" label="Outils" />
      <h2>Vérifier mon jeu</h2>
      <p className="muted">Le micro écoute une corde à la fois et te dit laquelle sonne mal, pourquoi, et comment corriger. Sans micro, tu peux faire la même vérification à l’oreille.</p>
      <section className="card" aria-labelledby="etalonnage">
        <h2 id="etalonnage">Étalonnage</h2>
        <p className={cal ? 'muted' : ''}>
          {cal ? `Fait le ${dateFmt.format(new Date(cal.at))} (écart guitare / silence : ${Math.round(cal.inputLevelDb - cal.noiseFloorDb)} dB).` : 'Pas encore fait : 10 secondes pour des verdicts plus sûrs.'}
        </p>
        <Link to="/outils/diagnostic/etalonnage" className="btn">{cal ? 'Refaire l’étalonnage' : 'Étalonner le micro'}</Link>
      </section>
      <section className="card" aria-labelledby="verif-accord">
        <h2 id="verif-accord">Vérifier un accord</h2>
        <div className="chips">
          {QUICK.map((id) => {
            const c = getChord(id)!;
            return (
              <Link key={id} to={`/outils/accords/${encodeURIComponent(id)}/verifier`} className="chip" aria-label={`Vérifier ${c.label}`}>
                {c.symbol}{id === 'F-petit' ? ' (petit barré)' : ''}
              </Link>
            );
          })}
        </div>
        <p className="muted small">Tous les autres accords : ouvre-les depuis la <Link to="/outils/accords">bibliothèque d’accords</Link>, bouton « Vérifier cet accord ».</p>
      </section>
      <ul className="list">
        <li>
          <Link to="/outils/diagnostic/note" className="list-item">
            <span className="thumb" data-tone="surf"><Icon name="note" size={24} /></span>
            <span className="grow"><strong>Vérifier une note</strong><span className="muted block">Une corde, une case : justesse et tenue.</span></span>
          </Link>
        </li>
        <li>
          <Link to="/outils/diagnostic/posture" className="list-item">
            <span className="thumb" data-tone="shell"><Icon name="hand" size={24} /></span>
            <span className="grow"><strong>Auto-vérification de posture</strong><span className="muted block">Installation, main gauche, main droite, son.</span></span>
          </Link>
        </li>
      </ul>
      {checks.length > 0 && (
        <section className="card" aria-labelledby="verif-recentes">
          <h2 id="verif-recentes">Vérifications récentes</h2>
          <ul className="history">
            {checks.map((c) => {
              const ok = c.perString.filter((p) => p.result === 'juste').length;
              const issues = c.perString.filter((p) => p.result !== 'juste');
              return (
                <li key={c.id} className="history-item">
                  <div className="grow">
                    <strong>{c.kind === 'accord' ? getChord(c.target)?.symbol ?? c.target : `Note : ${c.target}`}</strong>
                    <span className="muted block small">
                      {dateFmt.format(new Date(c.at))} · {ok}/{c.perString.length} juste{ok > 1 ? 's' : ''}
                      {issues.length > 0 && ` · ${issues.map((p) => `corde ${p.string} ${RESULT_LABELS[p.result].toLowerCase()}`).join(', ')}`}
                    </span>
                  </div>
                  {c.kind === 'accord' && getChord(c.target) && (
                    <Link to={`/outils/accords/${encodeURIComponent(c.target)}/verifier`} className="btn small">Refaire</Link>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </>
  );
}
