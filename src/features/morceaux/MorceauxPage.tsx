import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../../data/db';
import { EMPTY_FILTER, filterSongs, masteredSymbols, STATUS_LABELS, type LibraryFilter } from './library';
import { getTuning } from '../../music/tunings';
import { Cover } from '../../ui/Cover';
import { Difficulty } from '../../ui/Difficulty';
import { Icon } from '../../ui/Icon';
import { createPlaylist } from './songs';
import { readiness } from './ready';

export function MorceauxPage() {
  const songs = useLiveQuery(() => db.songs.toArray(), []);
  const chordProgress = useLiveQuery(() => db.chordProgress.toArray(), []) ?? [];
  const playlists = useLiveQuery(() => db.playlists.toArray(), []) ?? [];
  const [f, setF] = useState<LibraryFilter>(EMPTY_FILTER);
  const [playlistId, setPlaylistId] = useState('');
  const [newList, setNewList] = useState('');
  const mastered = masteredSymbols(chordProgress);
  const set = (patch: Partial<LibraryFilter>) => setF((x) => ({ ...x, ...patch }));
  const pl = playlists.find((p) => p.id === playlistId);
  const shown = filterSongs(songs ?? [], { ...f, playlistSongIds: pl ? pl.songIds : null }, mastered);
  const keys = [...new Set((songs ?? []).map((s) => s.key).filter((k): k is string => !!k))].sort();
  const ready = readiness(songs ?? [], mastered);
  const filtered = JSON.stringify(f) !== JSON.stringify(EMPTY_FILTER) || !!pl;

  return (
    <>
      <div className="search">
        <label htmlFor="song-search" className="sr-only">Rechercher</label>
        <Icon name="search" size={22} />
        <input id="song-search" type="search" value={f.query} onChange={(e) => set({ query: e.target.value })} placeholder="Titre, artiste, étiquette" />
      </div>
      <div className="chips scroll" role="group" aria-label="Statut">
        {(['tous', 'a-apprendre', 'en-cours', 'maitrise'] as const).map((s) => (
          <button key={s} type="button" className={`chip${f.status === s ? ' on' : ''}`} aria-pressed={f.status === s} onClick={() => set({ status: s })}>
            {s === 'tous' ? 'Tous' : STATUS_LABELS[s]}
          </button>
        ))}
        <button type="button" className={`chip${f.favoritesOnly ? ' on' : ''}`} aria-pressed={f.favoritesOnly} onClick={() => set({ favoritesOnly: !f.favoritesOnly })}><Icon name="star" size={17} /> Favoris</button>
        <button type="button" className={`chip${f.playableOnly ? ' on' : ''}`} aria-pressed={f.playableOnly} onClick={() => set({ playableOnly: !f.playableOnly })}>Avec mes accords maîtrisés</button>
      </div>
      <details className="more-filters">
        <summary>Plus de filtres</summary>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="f-diff">Difficulté</label>
            <select id="f-diff" value={f.difficulty ?? ''} onChange={(e) => set({ difficulty: e.target.value ? Number(e.target.value) : null })}>
              <option value="">Toutes</option>
              {[1, 2, 3, 4, 5].map((d) => <option key={d} value={d}>{'●'.repeat(d)} ({d}/5)</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="f-key">Tonalité</label>
            <select id="f-key" value={f.key ?? ''} onChange={(e) => set({ key: e.target.value || null })}>
              <option value="">Toutes</option>
              {keys.map((k) => <option key={k} value={k}>{k}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="f-tempo">Tempo maximum</label>
            <select id="f-tempo" value={f.maxTempo ?? ''} onChange={(e) => set({ maxTempo: e.target.value ? Number(e.target.value) : null })}>
              <option value="">Tous</option>
              {[60, 80, 100, 120, 140].map((t) => <option key={t} value={t}>{t} BPM</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="f-list">Playlist ou setlist</label>
            <select id="f-list" value={playlistId} onChange={(e) => setPlaylistId(e.target.value)}>
              <option value="">Toute la bibliothèque</option>
              {playlists.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
        </div>
      </details>
      {filtered && (
        <button type="button" className="btn small clear-filters" onClick={() => { setF(EMPTY_FILTER); setPlaylistId(''); }}>Effacer les filtres</button>
      )}

      <Link to="/morceaux/prets" className="list-item ready-banner">
        <span className="thumb" data-tone="surf"><Icon name="check" size={24} /></span>
        <span className="grow">
          <strong className="block">Prêt à jouer</strong>
          <span className="muted small block">
            {mastered.size === 0 ? 'Coche les accords que tu sais faire pour voir tes morceaux'
              : `${ready.ready.length} avec tes accords · ${ready.oneAway.length} à un accord près`}
          </span>
        </span>
      </Link>

      <div className="section-head">
        <h2>{pl ? pl.name : 'Mes morceaux'} ({shown.length})</h2>
        <Link to="/morceaux/importer" className="btn small" aria-label="Importer une tablature"><Icon name="plus" size={18} /> Importer</Link>
      </div>
      {songs && songs.length === 0 && <p className="muted">Ta bibliothèque est vide. Importe une tablature pour commencer.</p>}
      {songs && songs.length > 0 && shown.length === 0 && <p className="muted">Aucun morceau ne correspond à ces filtres.</p>}
      <ul className="song-list">
        {shown.map((s) => (
          <li key={s.id}>
            <Link to={`/morceaux/${s.id}`} className="list-item song-row">
              <Cover title={s.title} artist={s.artist} />
              <span className="grow">
                <strong className="block truncate">{s.title}</strong>
                <span className="muted small block truncate">{s.artist}</span>
                <span className="song-meta">
                  {s.status !== 'a-apprendre' && <span className={`pill ${s.status}`}>{STATUS_LABELS[s.status]}</span>}
                  {s.tuning !== 'standard' && <span className="pill">{getTuning(s.tuning).label.split(' (')[0]}</span>}
                  <span className="truncate">{s.chords.join(' ')}</span>
                </span>
              </span>
              {s.favorite && <span className="fav" role="img" aria-label="Favori"><Icon name="starFull" size={18} /></span>}
              <Difficulty value={s.difficulty} />
            </Link>
          </li>
        ))}
      </ul>

      <section className="card" aria-labelledby="playlists">
        <h2 id="playlists">Playlists et setlists</h2>
        <ul className="list">
          {playlists.map((p) => (
            <li key={p.id}>
              <Link to={`/morceaux/listes/${p.id}`} className="list-item">
                <span className="grow">{p.name} <span className="muted">· {p.kind === 'setlist' ? 'setlist' : 'playlist'} · {p.songIds.length} morceau{p.songIds.length > 1 ? 'x' : ''}</span></span>
              </Link>
            </li>
          ))}
        </ul>
        <form className="row" onSubmit={async (e) => { e.preventDefault(); if (newList.trim()) { await createPlaylist(db, newList, 'playlist'); setNewList(''); } }}>
          <label htmlFor="new-list" className="sr-only">Nom de la nouvelle liste</label>
          <input id="new-list" type="text" className="input grow" value={newList} onChange={(e) => setNewList(e.target.value)} placeholder="Nom de la nouvelle liste" />
          <button type="submit" className="btn" disabled={!newList.trim()}>Créer</button>
        </form>
      </section>

      <div className="row">
        <Link to="/outils/accords" className="btn grow"><Icon name="chord" /> Accords</Link>
        <Link to="/outils/transposeur" className="btn grow"><Icon name="swap" /> Transposeur</Link>
      </div>
    </>
  );
}
