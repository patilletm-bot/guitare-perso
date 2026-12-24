import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../../data/db';
import { CHORDS, CHORD_CATEGORIES, type ChordCategory } from '../../content/chords';
import { BackLink } from '../../ui/BackLink';
import { ChordDiagram } from '../../ui/ChordDiagram';
import { Icon } from '../../ui/Icon';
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
      <div className="search">
        <label htmlFor="chord-search" className="sr-only">Rechercher</label>
        <Icon name="search" size={22} />
        <input id="chord-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Bm, Sol, sus…" />
      </div>
      <div className="chips scroll" role="group" aria-label="Filtrer les accords">
        {[{ id: 'tous', label: 'Tous' }, { id: 'favoris', label: 'Favoris' }, ...CHORD_CATEGORIES].map((c) => (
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
              <span className="chord-symbol">
                {c.symbol}
                {byId.get(c.id)?.favorite && <Icon name="starFull" size={16} />}
                {byId.get(c.id)?.mastered && <Icon name="check" size={18} />}
              </span>
              <span className="muted small">{c.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
