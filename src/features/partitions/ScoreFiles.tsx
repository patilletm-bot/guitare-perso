import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../../data/db';
import { DeleteButton } from '../../ui/DeleteButton';
import { Icon } from '../../ui/Icon';
import { FORMAT_LABELS, SCORE_ACCEPT, ScoreFileError, addScoreFile, checkScoreFile, deleteScoreFile } from './scores';
import { readScoreMeta } from './scoreMeta';

/** Partitions Guitar Pro / MusicXML d'un morceau : liste, ajout, suppression. */
export function ScoreFiles({ songId }: { songId: string }) {
  const files = useLiveQuery(() => db.scoreFiles.where('songId').equals(songId).toArray(), [songId]) ?? [];
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onFile(f: File) {
    setBusy(true);
    setError('');
    try {
      const bytes = new Uint8Array(await f.arrayBuffer());
      checkScoreFile(f.name, bytes);
      await readScoreMeta(bytes); // refuse un fichier illisible avant de l'enregistrer
      await addScoreFile(db, songId, f.name, bytes);
    } catch (e) {
      setError(e instanceof ScoreFileError ? e.message : 'Ce fichier n’a pas pu être lu comme une partition.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card" aria-labelledby="scores">
      <h3 id="scores">Partitions Guitar Pro</h3>
      {files.length === 0 && <p className="muted small">Ajoute un fichier Guitar Pro (3 à 8) ou MusicXML : un curseur suit les notes au tempo choisi, au ralenti et en boucle, avec le métronome. Il reste sur ton téléphone.</p>}
      <ul className="list">
        {files.map((f) => (
          <li key={f.id} className="version">
            <div className="grow">
              <strong>{f.name}</strong>
              <span className="muted small block">{FORMAT_LABELS[f.format]} · {Math.max(1, Math.round(f.sizeBytes / 1024))} Ko · ajouté le {new Date(f.importedAt).toLocaleDateString('fr-FR')}</span>
            </div>
            <div className="stack">
              <Link to={`/morceaux/${songId}/partitions/${f.id}`} className="btn small">Ouvrir</Link>
              <DeleteButton label={`la partition ${f.name}`} onDelete={() => deleteScoreFile(db, f.id)} />
            </div>
          </li>
        ))}
      </ul>
      <label className="btn file-pick">
        <Icon name="plus" /> {busy ? 'Lecture…' : 'Ajouter un fichier Guitar Pro'}
        <input type="file" accept={SCORE_ACCEPT} className="sr-only" disabled={busy}
          onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void onFile(f); }} />
      </label>
      {error && <p role="alert" className="error">{error}</p>}
    </section>
  );
}
