import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { db } from '../../data/db';
import { BackLink } from '../../ui/BackLink';
import { Cover } from '../../ui/Cover';
import { Icon } from '../../ui/Icon';
import { NotFound } from '../../ui/NotFound';
import { movePlaylistItem, toggleInPlaylist } from './songs';

export function PlaylistPage() {
  const { playlistId = '' } = useParams();
  const navigate = useNavigate();
  const playlist = useLiveQuery(() => db.playlists.get(playlistId).then((x) => x ?? null), [playlistId]);
  const songs = useLiveQuery(() => db.songs.toArray(), []) ?? [];
  const [confirm, setConfirm] = useState(false);
  // Copie locale du nom : la base répond trop tard pour piloter la frappe lettre par lettre.
  const [name, setName] = useState<string | null>(null);
  useEffect(() => setName(null), [playlistId]);
  if (playlist === undefined) return <p className="muted">Chargement…</p>;
  if (!playlist) return <NotFound back="/morceaux" />;
  const byId = new Map(songs.map((s) => [s.id, s]));
  const others = songs.filter((s) => !playlist.songIds.includes(s.id));

  return (
    <>
      <BackLink to="/morceaux" label="Morceaux" />
      <div className="field">
        <label htmlFor="pl-name">Nom</label>
        <input id="pl-name" type="text" value={name ?? playlist.name}
          onChange={(e) => { setName(e.target.value); if (e.target.value.trim()) void db.playlists.update(playlist.id, { name: e.target.value.trim() }); }}
          onBlur={() => { if (!name?.trim()) setName(null); }} />
      </div>
      <fieldset className="segmented">
        <legend>Type</legend>
        {(['playlist', 'setlist'] as const).map((k) => (
          <label key={k} className="segment">
            <input type="radio" name="kind" checked={playlist.kind === k} onChange={() => db.playlists.update(playlist.id, { kind: k })} />
            <span>{k === 'playlist' ? 'Playlist (à travailler)' : 'Setlist (à jouer dans l’ordre)'}</span>
          </label>
        ))}
      </fieldset>
      <h2>Morceaux ({playlist.songIds.length})</h2>
      <ol className="list">
        {playlist.songIds.map((id, i) => {
          const s = byId.get(id);
          if (!s) return null;
          return (
            <li key={id} className="list-item static">
              <Cover title={s.title} artist={s.artist} />
              <Link to={`/morceaux/${id}`} className="grow plain">{s.title}</Link>
              <button type="button" className="btn small square" aria-label={`Monter ${s.title}`} disabled={i === 0} onClick={() => movePlaylistItem(db, playlist.id, i, -1)}><Icon name="up" /></button>
              <button type="button" className="btn small square" aria-label={`Descendre ${s.title}`} disabled={i === playlist.songIds.length - 1} onClick={() => movePlaylistItem(db, playlist.id, i, 1)}><Icon name="down" /></button>
              <button type="button" className="btn small square" aria-label={`Retirer ${s.title}`} onClick={() => toggleInPlaylist(db, playlist.id, id)}><Icon name="close" /></button>
            </li>
          );
        })}
      </ol>
      {others.length > 0 && (
        <>
          <h3>Ajouter</h3>
          <ul className="list">
            {others.map((s) => (
              <li key={s.id} className="list-item static">
                <Cover title={s.title} artist={s.artist} />
                <span className="grow">{s.title}</span>
                <button type="button" className="btn small" onClick={() => toggleInPlaylist(db, playlist.id, s.id)}><Icon name="plus" size={18} /> Ajouter</button>
              </li>
            ))}
          </ul>
        </>
      )}
      <button type="button" className="btn danger" onClick={() => setConfirm(true)}>Supprimer la liste</button>
      {confirm && (
        <div className="confirm" role="alertdialog" aria-label="Confirmer la suppression">
          <p>Supprimer la liste « {playlist.name} » ? Les morceaux restent dans ta bibliothèque.</p>
          <div className="row">
            <button type="button" className="btn danger" onClick={async () => { await db.playlists.delete(playlist.id); navigate('/morceaux'); }}>Supprimer</button>
            <button type="button" className="btn" onClick={() => setConfirm(false)}>Annuler</button>
          </div>
        </div>
      )}
    </>
  );
}
