import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../../data/db';
import { requestPersist } from '../../platform/storage';
import { DeleteButton } from '../../ui/DeleteButton';
import { Icon } from '../../ui/Icon';
import { AUDIO_ACCEPT, AudioFileError, addAudioTrack, checkAudioFile, deleteAudioTrack, formatTime, readDuration } from './tracks';

/** Fichiers audio d'un morceau (MP3…) : liste, ajout, suppression. */
export function AudioFiles({ songId }: { songId: string }) {
  const tracks = useLiveQuery(() => db.audioTracks.where('songId').equals(songId).toArray(), [songId]) ?? [];
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onFile(f: File) {
    setBusy(true);
    setError('');
    try {
      checkAudioFile(f.size);
      const duration = await readDuration(f);
      await addAudioTrack(db, songId, f.name, f, duration);
      void requestPersist();
    } catch (e) {
      const full = e instanceof Error && /quota/i.test(`${e.name} ${e.message}`);
      setError(e instanceof AudioFileError ? e.message : full ? 'Plus assez de place sur le téléphone pour ce fichier.' : 'Ce fichier n’a pas pu être enregistré.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card" aria-labelledby="audio">
      <h3 id="audio">Jouer sur le vrai morceau</h3>
      {tracks.length === 0 && <p className="muted small">Ajoute l’enregistrement que tu possèdes (MP3, M4A…) : tu peux le ralentir sans changer la hauteur et répéter un passage. Il reste sur ton téléphone.</p>}
      <ul className="list">
        {tracks.map((t) => (
          <li key={t.id} className="version">
            <div className="grow">
              <strong className="file-name">{t.name}</strong>
              <span className="muted small block">{formatTime(t.durationSec)} · {(t.sizeBytes / 1024 / 1024).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} Mo</span>
            </div>
            <div className="stack">
              <Link to={`/morceaux/${songId}/audio/${t.id}`} className="btn small">Écouter</Link>
              <DeleteButton label={`l’audio ${t.name}`} onDelete={() => deleteAudioTrack(db, t.id)} />
            </div>
          </li>
        ))}
      </ul>
      {tracks.length > 0 && <p className="muted small">Les fichiers audio ne sont pas dans la sauvegarde : garde les originaux.</p>}
      <label className={`btn file-btn${busy ? ' busy' : ''}`}>
        <Icon name="plus" /> {busy ? 'Ajout en cours…' : 'Ajouter un fichier audio'}
        <input type="file" accept={AUDIO_ACCEPT} className="sr-only" disabled={busy}
          onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void onFile(f); }} />
      </label>
      {error && <p role="alert" className="error">{error}</p>}
    </section>
  );
}
