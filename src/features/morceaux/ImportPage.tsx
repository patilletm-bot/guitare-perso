import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { db } from '../../data/db';
import { BackLink } from '../../ui/BackLink';
import { ImportEditor, type EditorState } from './ImportEditor';
import { addVersion, createSongFromImport, updateSong } from './songs';
import { clearShare, findExisting, peekShare, splitTitle } from './share';
import { SCORE_ACCEPT, ScoreFileError, addScoreFile, checkScoreFile } from '../partitions/scores';
import { readScoreMeta } from '../partitions/scoreMeta';

export function ImportPage() {
  const [params] = useSearchParams();
  const fixedSongId = params.get('morceau');
  const allSongs = useLiveQuery(() => db.songs.orderBy('title').toArray(), []) ?? [];
  // Choix « nouveau morceau » ou « version d'un morceau existant » (null = suivre la suggestion).
  const [picked, setPicked] = useState<string | null>(null);
  const navigate = useNavigate();
  // Texte reçu par « Partager » depuis le navigateur (gardé jusqu'à l'enregistrement).
  const [shared] = useState(() => (params.get('partage') ? peekShare(window.sessionStorage) : null));
  const guess = shared ? splitTitle(shared.title) : { title: '', artist: '' };
  const [title, setTitle] = useState(guess.title);
  const [artist, setArtist] = useState(guess.artist);
  const [state, setState] = useState<EditorState>({ rawText: shared?.text ?? '', reverted: new Set(), source: shared?.source ?? '', label: '', reliability: null });
  const [saving, setSaving] = useState(false);
  const suggestion = fixedSongId ? undefined : findExisting(allSongs, title, artist);
  const songId = fixedSongId ?? (picked === null ? suggestion?.id ?? null : picked || null);
  const song = allSongs.find((x) => x.id === songId);

  const [scoreError, setScoreError] = useState('');
  const [scoreBusy, setScoreBusy] = useState(false);

  /** Fichier Guitar Pro : nouveau morceau (titre, artiste et tempo lus dans le fichier) ou partition du morceau choisi. */
  async function importScore(f: File) {
    setScoreBusy(true);
    setScoreError('');
    try {
      const bytes = new Uint8Array(await f.arrayBuffer());
      checkScoreFile(f.name, bytes);
      const meta = await readScoreMeta(bytes);
      let id = songId;
      if (!id) {
        const existing = findExisting(allSongs, meta.title, meta.artist);
        id = existing?.id ?? (await createSongFromImport(db, {
          title: meta.title || f.name.replace(/\.[^.]+$/, ''),
          artist: meta.artist,
          rawText: `Partition Guitar Pro : ${f.name}\nOuvre-la depuis « Partitions Guitar Pro » dans la fiche du morceau.`,
          reverted: new Set(),
          source: f.name,
          label: 'Partition',
          reliability: null,
        }));
        if (!existing && meta.tempo) await updateSong(db, id, { originalTempo: meta.tempo, workTempo: Math.max(40, Math.round(meta.tempo * 0.75)) });
      }
      const scoreId = await addScoreFile(db, id, f.name, bytes);
      navigate(`/morceaux/${id}/partitions/${scoreId}`);
    } catch (e) {
      setScoreError(e instanceof ScoreFileError ? e.message : 'Ce fichier n’a pas pu être lu comme une partition.');
      setScoreBusy(false);
    }
  }

  async function save() {
    setSaving(true);
    const draft = { ...state, title, artist };
    if (songId) {
      await addVersion(db, songId, draft);
      clearShare(window.sessionStorage);
      navigate(`/morceaux/${songId}`);
    } else {
      const id = await createSongFromImport(db, draft);
      clearShare(window.sessionStorage);
      navigate(`/morceaux/${id}`);
    }
  }

  return (
    <>
      <BackLink to={fixedSongId ? `/morceaux/${fixedSongId}` : '/morceaux'} label={fixedSongId && song ? song.title : 'Morceaux'} />
      <h2>{fixedSongId ? `Nouvelle version de « ${song?.title ?? ''} »` : 'Importer une tablature'}</h2>
      <section className="card">
        <h3>Fichier Guitar Pro ou MusicXML</h3>
        <p className="muted small">Guitar Pro 3 à 8 (.gp3, .gp4, .gp5, .gpx, .gp) ou MusicXML. Un curseur suit les notes au tempo choisi, avec le métronome. Le fichier reste sur ton téléphone.</p>
        <label className="btn file-pick">
          {scoreBusy ? 'Lecture…' : 'Choisir un fichier Guitar Pro'}
          <input type="file" accept={SCORE_ACCEPT} className="sr-only" disabled={scoreBusy}
            onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void importScore(f); }} />
        </label>
        {scoreError && <p role="alert" className="error">{scoreError}</p>}
      </section>
      {shared && <p role="status" className="ok">Texte reçu par partage. Vérifie le titre et l’artiste, puis enregistre : il reste sur ton téléphone.</p>}
      <p className="muted">
        Accords seuls, accords au-dessus des paroles ou tablature : le texte collé est conservé tel quel et reste sur ton téléphone. Le nettoyage est affiché ligne par ligne et chaque transformation peut être annulée.
      </p>
      {!fixedSongId && allSongs.length > 0 && (
        <div className="field">
          <label htmlFor="target">Enregistrer dans</label>
          <select id="target" value={songId ?? ''} onChange={(e) => setPicked(e.target.value)}>
            <option value="">Un nouveau morceau</option>
            {allSongs.map((x) => <option key={x.id} value={x.id}>{x.title} · {x.artist}</option>)}
          </select>
          {songId && <p className="muted small">Le texte devient une nouvelle version de « {song?.title} », affichée dans la fiche et en mode Pratiquer. La fiche de travail reste disponible dans « Versions ».</p>}
          {!songId && <p className="muted small">Si le morceau est déjà dans ta bibliothèque, choisis-le ici pour éviter un doublon.</p>}
        </div>
      )}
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
