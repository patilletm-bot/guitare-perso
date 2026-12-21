import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../../data/db';
import { CHORDS, CHORD_CATEGORIES, type ChordCategory } from '../../content/chords';
import { BackLink } from '../../ui/BackLink';
import { ChordDiagram } from '../../ui/ChordDiagram';
import { useSettings } from '../../app/useSettings';

type Filter = ChordCategory | 'tous' | 'favoris';

export function AccordsPage({ back = '/outils', backLabel = 'Outils' }: { back?: string; backLabel?: string }) {
  const settings = useSettings();
  const [filter, setFilter] = useState<Filter>('tous');
  const [query, setQuery] = useState('');
  const progress = useLiveQuery(() => db.chordProgress.toArray(), []) ?? [];
  const byId = new Map(progress.map((p) => [p.chordId, p]));
  const q = query.trim().toLowerCase();
  const shown = CHORDS.filter((c) => {
    if (filter === 'favoris' && !byId.get(c.id)?.favorite) return false;
    if (filter !== 'tous' && filter !== 'favoris' && c.category !== filter) return false;
    return !q || c.symbol.toLowerCase().startsWith(q) || c.label.toLowerCase().includes(q);
  });

  return (
    <>
      <BackLink to={back} label={backLabel} />
      <h2>Accords</h2>
      <div className="field">
        <label htmlFor="chord-search">Rechercher</label>
        <input id="chord-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Bm, Sol, sus…" />
      </div>
      <div className="chips" role="group" aria-label="Filtrer les accords">
        {[{ id: 'tous', label: 'Tous' }, { id: 'favoris', label: '★ Favoris' }, ...CHORD_CATEGORIES].map((c) => (
          <button key={c.id} type="button" className={`chip${filter === c.id ? ' on' : ''}`} aria-pressed={filter === c.id} onClick={() => setFilter(c.id as Filter)}>
            {c.label}
          </button>
        ))}
      </div>
      {shown.length === 0 && <p className="muted">Aucun accord ne correspond.</p>}
      <ul className="chord-grid">
        {shown.map((c) => (
          <li key={c.id}>
            <Link to={`/outils/accords/${encodeURIComponent(c.id)}`} className="chord-tile">
              <ChordDiagram shape={c} leftHanded={settings.leftHanded} size={120} />
              <span>
                {c.symbol}
                {byId.get(c.id)?.favorite ? ' ★' : ''}
                {byId.get(c.id)?.mastered ? ' ✓' : ''}
              </span>
              <span className="muted small">{c.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
