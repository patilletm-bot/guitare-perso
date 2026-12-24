import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router-dom';
import { db } from '../../data/db';
import { Cover } from '../../ui/Cover';
import { Difficulty } from '../../ui/Difficulty';
import { Icon } from '../../ui/Icon';
import { toggleChordFlag } from '../accords/chordProgress';
import { masteredSymbols } from './library';
import { libraryChords, readiness } from './ready';

const plural = (n: number, one: string, many: string) => `${n} ${n > 1 ? many : one}`;

/** « Prêt à jouer » : les morceaux jouables avec les accords maîtrisés, et ceux à un accord près. */
export function PretsPage() {
  const songs = useLiveQuery(() => db.songs.toArray(), []);
  const progress = useLiveQuery(() => db.chordProgress.toArray(), []);
  if (!songs || !progress) return <p className="muted">Chargement…</p>;
  const mastered = masteredSymbols(progress);
  const masteredIds = new Set(progress.filter((p) => p.mastered).map((p) => p.chordId));
  const r = readiness(songs, mastered);
  const chords = libraryChords(songs);

  return (
    <>
      <h2>Prêt à jouer</h2>
      <p className="muted">Coche les accords que tu sais faire : l’appli te montre les morceaux que tu peux jouer tout de suite, et l’accord qui t’en ouvre le plus.</p>

      <section className="card" aria-labelledby="mes-accords">
        <h3 id="mes-accords">Mes accords ({mastered.size})</h3>
        <div className="chips" role="group" aria-label="Accords maîtrisés">
          {chords.map((c) => (
            <button key={c.chordId} type="button" className={`chip${masteredIds.has(c.chordId) ? ' on' : ''}`} aria-pressed={masteredIds.has(c.chordId)}
              onClick={() => toggleChordFlag(db, c.chordId, 'mastered')}>
              {masteredIds.has(c.chordId) && <Icon name="check" size={16} />} {c.symbol}
            </button>
          ))}
        </div>
        <p className="muted small">Les accords sont classés du plus courant au plus rare dans ta bibliothèque. Une version simplifiée maîtrisée compte (Fmaj7 pour F, B7 pour B). En drop C et drop D, un power chord maîtrisé suffit : ils se jouent d’un doigt à plat.</p>
      </section>

      {mastered.size === 0 ? (
        <p className="muted">Coche au moins un accord pour voir tes morceaux.</p>
      ) : (
        <>
          <section aria-labelledby="prets">
            <h3 id="prets">Avec tes accords ({r.ready.length})</h3>
            {r.ready.length === 0 && <p className="muted">Aucun morceau pour l’instant : regarde plus bas quel accord apprendre en premier.</p>}
            <ul className="song-list">
              {r.ready.map((s) => (
                <li key={s.id}>
                  <Link to={`/morceaux/${s.id}`} className="list-item song-row">
                    <Cover title={s.title} artist={s.artist} />
                    <span className="grow">
                      <strong className="block truncate">{s.title}</strong>
                      <span className="muted small block truncate">{s.artist}</span>
                      <span className="song-meta"><span className="truncate">{[...new Set(s.chords)].join(' ')}</span></span>
                    </span>
                    <Difficulty value={s.difficulty} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {r.unlocks.length > 0 && (
            <section className="card" aria-labelledby="un-accord">
              <h3 id="un-accord">Il te manque un accord</h3>
              <ul className="list">
                {r.unlocks.map((u) => (
                  <li key={u.symbol} className="unlock">
                    <div className="row">
                      <strong className="grow">Apprends {u.symbol} : {plural(u.songs.length, 'morceau de plus', 'morceaux de plus')}</strong>
                      {u.chordId && <Link to={`/outils/accords/${encodeURIComponent(u.chordId)}`} className="btn small">Voir l’accord</Link>}
                    </div>
                    <p className="small">
                      {u.songs.map((s, i) => (
                        <span key={s.id}>{i > 0 && ', '}<Link to={`/morceaux/${s.id}`}>{s.title}</Link></span>
                      ))}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </>
  );
}
