import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { db } from '../../data/db';
import { BackLink } from '../../ui/BackLink';
import { ImportEditor, type EditorState } from './ImportEditor';
import { addVersion, createSongFromImport } from './songs';
import { splitTitle, takeShare } from './share';

export function ImportPage() {
  const [params] = useSearchParams();
  const songId = params.get('morceau');
  const song = useLiveQuery(() => (songId ? db.songs.get(songId) : undefined), [songId]);
  const navigate = useNavigate();
  // Texte reçu par « Partager » depuis le navigateur (lu une seule fois).
  const [shared] = useState(() => (params.get('partage') ? takeShare(window.sessionStorage) : null));
  const guess = shared ? splitTitle(shared.title) : { title: '', artist: '' };
  const [title, setTitle] = useState(guess.title);
  const [artist, setArtist] = useState(guess.artist);
  const [state, setState] = useState<EditorState>({ rawText: shared?.text ?? '', reverted: new Set(), source: shared?.source ?? '', label: '', reliability: null });
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const draft = { ...state, title, artist };
    if (songId) {
      await addVersion(db, songId, draft);
      navigate(`/morceaux/${songId}`);
    } else {
      const id = await createSongFromImport(db, draft);
      navigate(`/morceaux/${id}`);
    }
  }

  return (
    <>
      <BackLink to={songId ? `/morceaux/${songId}` : '/morceaux'} label={song ? song.title : 'Morceaux'} />
      <h2>{songId ? `Nouvelle version de « ${song?.title ?? ''} »` : 'Importer une tablature'}</h2>
      {shared && <p role="status" className="ok">Texte reçu par partage. Vérifie le titre et l’artiste, puis enregistre : il reste sur ton téléphone.</p>}
      <p className="muted">
        Le texte collé est conservé tel quel. Le nettoyage est affiché ligne par ligne et chaque transformation peut être annulée.
      </p>
      {!songId && (
        <div className="form-grid">
          <div className="field">
            <label htmlFor="title">Titre</label>
            <input id="title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="artist">Artiste</label>
            <input id="artist" type="text" value={artist} onChange={(e) => setArtist(e.target.value)} />
          </div>
        </div>
      )}
      <ImportEditor state={state} onChange={setState} />
      <button type="button" className="btn primary big" disabled={!state.rawText.trim() || (!songId && !title.trim()) || saving} onClick={save}>
        Enregistrer {songId ? 'la version' : 'le morceau'}
      </button>
      {!songId && !title.trim() && state.rawText.trim() && <p className="muted small">Indique un titre pour enregistrer.</p>}
    </>
  );
}
