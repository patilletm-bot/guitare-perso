import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { db } from '../../data/db';
import type { Song } from '../../data/types';
import { TUNINGS, getTuning } from '../../music/tunings';
import { downloadText } from '../../platform/files';
import { BackLink } from '../../ui/BackLink';
import { Cover } from '../../ui/Cover';
import { DeleteButton } from '../../ui/DeleteButton';
import { Difficulty } from '../../ui/Difficulty';
import { Icon } from '../../ui/Icon';
import { NotFound } from '../../ui/NotFound';
import { NumberInput } from '../../ui/NumberInput';
import { STATUS_LABELS } from './library';
import { SongChords, SongGuide } from './SongChords';
import { AudioFiles } from '../audio/AudioFiles';
import { ScoreFiles } from '../partitions/ScoreFiles';
import { deleteSong, deleteVersion, reliabilityText, setActiveVersion, songToText, toggleInPlaylist, updateSong, versionSignals } from './songs';
import { updateSettings } from '../../data/settings';

type Draft = Pick<Song, 'title' | 'artist' | 'key' | 'capo' | 'tuning' | 'originalTempo' | 'workTempo' | 'difficulty' | 'status' | 'progress' | 'notes' | 'nextStep'>;

/** Champs modifiables de la fiche. Le reste (favori, accords, pratique) change ailleurs et ne doit pas être réécrit. */
function draftOf(s: Song): Draft {
  const { title, artist, key, capo, tuning, originalTempo, workTempo, difficulty, status, progress, notes, nextStep } = s;
  return { title, artist, key, capo, tuning, originalTempo, workTempo, difficulty, status, progress, notes, nextStep };
}

function NumberField({ id, label, ...rest }: { id: string; label: string; value: number | null; onChange: (v: number | null) => void; min: number; max: number }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <NumberInput id={id} nullable {...rest} />
    </div>
  );
}

export function SongPage() {
  const { songId = '' } = useParams();
  const navigate = useNavigate();
  const song = useLiveQuery(() => db.songs.get(songId).then((x) => x ?? null), [songId]);
  const versions = useLiveQuery(() => db.songVersions.where('songId').equals(songId).toArray(), [songId]) ?? [];
  const playlists = useLiveQuery(() => db.playlists.toArray(), []) ?? [];
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saved, setSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (song && !draft) setDraft(draftOf(song));
  }, [song, draft]);

  if (song === undefined && draft === null) return <p className="muted">Chargement…</p>;
  if (!song) return <NotFound back="/morceaux" />;
  const active = versions.find((v) => v.active) ?? versions[0];
  const d = draft ?? draftOf(song);
  const set = (patch: Partial<Draft>) => { setDraft({ ...d, ...patch }); setSaved(false); };

  async function save() {
    await updateSong(db, song!.id, { ...d, title: d.title.trim() || 'Sans titre' });
    setSaved(true);
  }

  async function markMastered() {
    const patch = { status: 'maitrise', progress: 100 } as const;
    setDraft({ ...d, ...patch });
    await updateSong(db, song!.id, { ...patch, lastPracticedAt: new Date().toISOString() });
  }

  return (
    <article>
      <BackLink to="/morceaux" label="Morceaux" />
      <header className="song-hero">
        <Cover title={song.title} artist={song.artist} />
        <div className="grow">
          <h2>{song.title}</h2>
          <p className="muted">{song.artist}</p>
          <span className={`pill ${song.status}`}>{STATUS_LABELS[song.status]}</span>
        </div>
      </header>
      <div className="row song-actions">
        <Link to={`/morceaux/${song.id}/pratique`} className="btn primary big" onClick={() => updateSettings(db, { lastSongId: song.id })}><Icon name="play" size={24} /> Pratiquer</Link>
        <Link to={`/morceaux/${song.id}/grille`} className="btn big">Sur la grille</Link>
        <button type="button" className={`btn round${song.favorite ? ' on' : ''}`} aria-pressed={song.favorite} aria-label={song.favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'} onClick={() => updateSong(db, song.id, { favorite: !song.favorite })}>
          <Icon name={song.favorite ? 'starFull' : 'star'} size={24} />
        </button>
      </div>
      {song.status !== 'maitrise' && <p><button type="button" className="btn" onClick={markMastered}><Icon name="check" /> Je sais le jouer</button></p>}
      <dl className="facts">
        <div><dt>Tonalité</dt><dd>{song.key ?? '–'}</dd></div>
        <div><dt>Tempo</dt><dd>{song.workTempo ?? song.originalTempo ?? '–'}</dd></div>
        <div><dt>Capo</dt><dd>{song.capo || 'Sans'}</dd></div>
        <div><dt>Niveau</dt><dd><Difficulty value={song.difficulty} /></dd></div>
      </dl>
      {song.tuning !== 'standard' && <p className="muted">Accordage : {getTuning(song.tuning).label}</p>}
      {song.nextStep && <p className="next-step"><strong>Prochaine étape :</strong> {song.nextStep}</p>}
      {song.notes && <p className="song-notes">{song.notes}</p>}

      <section className="card" aria-labelledby="song-chords">
        <h3 id="song-chords">Les accords</h3>
        {song.chords.length ? <SongChords chords={song.chords} tuning={song.tuning} /> : <p className="muted">Aucun accord reconnu dans la fiche.</p>}
      </section>

      {active && (
        <section className="card" aria-labelledby="song-guide">
          <h3 id="song-guide">Comment l’apprendre</h3>
          <SongGuide song={song} sections={active.sections} />
        </section>
      )}

      <AudioFiles songId={song.id} />

      <ScoreFiles songId={song.id} />

      <section className="card" aria-labelledby="versions">
        <h3 id="versions">Versions et confiance</h3>
        <ul className="list">
          {versions.map((v) => {
            const sig = versionSignals(v);
            return (
              <li key={v.id} className="version">
                <div className="grow">
                  <strong>{v.label}{v.active ? ' (active)' : ''}</strong>
                  <span className="block">Fiabilité : <span aria-label={v.reliability ? `${v.reliability} sur 5` : 'non évaluée'}>{reliabilityText(v)}</span></span>
                  <span className="muted small block">
                    Source : {v.source || 'non précisée'} · importée le {new Date(v.importedAt).toLocaleDateString('fr-FR')}
                    {' · '}{sig.corrections} correction{sig.corrections > 1 ? 's' : ''} perso
                    {sig.ambiguous ? ` · ${sig.ambiguous} ligne${sig.ambiguous > 1 ? 's' : ''} ambiguë${sig.ambiguous > 1 ? 's' : ''} à vérifier` : ''}
                    {sig.removed ? ` · ${sig.removed} ligne${sig.removed > 1 ? 's' : ''} retirée${sig.removed > 1 ? 's' : ''} au nettoyage` : ''}
                  </span>
                </div>
                <div className="stack">
                  <Link to={`/morceaux/${song.id}/versions/${v.id}`} className="btn small">Corriger</Link>
                  {!v.active && <button type="button" className="btn small" onClick={() => setActiveVersion(db, song.id, v.id)}>Utiliser</button>}
                  {versions.length > 1 && <DeleteButton label={`la version ${v.label}`} onDelete={() => deleteVersion(db, v.id)} />}
                </div>
              </li>
            );
          })}
        </ul>
        <p className="muted small">Pour ajouter une tablature (riff, solo, morceau complet), colle-la ou partage-la depuis ton navigateur avec « Ajouter une version » : les lignes de tablature sont reconnues et restent sur ton téléphone.</p>
        <Link to={`/morceaux/importer?morceau=${song.id}`} className="btn"><Icon name="plus" /> Ajouter une version</Link>
      </section>

      <details className="card fold">
        <summary>Modifier la fiche</summary>
        <div className="form-grid">
          <div className="field"><label htmlFor="s-title">Titre</label><input id="s-title" type="text" value={d.title} onChange={(e) => set({ title: e.target.value })} /></div>
          <div className="field"><label htmlFor="s-artist">Artiste</label><input id="s-artist" type="text" value={d.artist} onChange={(e) => set({ artist: e.target.value })} /></div>
          <div className="field"><label htmlFor="s-key">Tonalité</label><input id="s-key" type="text" value={d.key ?? ''} onChange={(e) => set({ key: e.target.value.trim() || null })} /></div>
          <NumberField id="s-capo" label="Capodastre (case)" value={d.capo} min={0} max={12} onChange={(v) => set({ capo: v ?? 0 })} />
          <div className="field">
            <label htmlFor="s-tuning">Accordage</label>
            <select id="s-tuning" value={d.tuning} onChange={(e) => set({ tuning: e.target.value as Song['tuning'] })}>
              {TUNINGS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
            </select>
          </div>
          <NumberField id="s-work" label="Tempo de travail (BPM)" value={d.workTempo} min={30} max={260} onChange={(v) => set({ workTempo: v })} />
          <NumberField id="s-orig" label="Tempo original (BPM)" value={d.originalTempo} min={30} max={260} onChange={(v) => set({ originalTempo: v })} />
          <div className="field">
            <label htmlFor="s-diff">Difficulté</label>
            <select id="s-diff" value={d.difficulty} onChange={(e) => set({ difficulty: Number(e.target.value) as Song['difficulty'] })}>
              {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} / 5</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="s-status">Statut</label>
            <select id="s-status" value={d.status} onChange={(e) => set({ status: e.target.value as Song['status'] })}>
              {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <NumberField id="s-progress" label="Avancement (%)" value={d.progress} min={0} max={100} onChange={(v) => set({ progress: v ?? 0 })} />
        </div>
        <div className="field"><label htmlFor="s-next">Prochaine étape</label><input id="s-next" type="text" value={d.nextStep} onChange={(e) => set({ nextStep: e.target.value })} /></div>
        <div className="field"><label htmlFor="s-notes">Notes</label><textarea id="s-notes" rows={3} value={d.notes} onChange={(e) => set({ notes: e.target.value })} /></div>
        <div className="row">
          <button type="button" className="btn primary" onClick={save}>Enregistrer la fiche</button>
        </div>
        {saved && <p role="status" className="ok">Fiche enregistrée.</p>}
      </details>

      {playlists.length > 0 && (
        <section className="card" aria-labelledby="in-lists">
          <h3 id="in-lists">Dans mes listes</h3>
          {playlists.map((p) => (
            <label key={p.id} className="check">
              <input type="checkbox" checked={p.songIds.includes(song.id)} onChange={() => toggleInPlaylist(db, p.id, song.id)} />
              <span>{p.name}</span>
            </label>
          ))}
        </section>
      )}

      <section className="card">
        <div className="row">
          {active && (
            <button type="button" className="btn" onClick={() => downloadText(`${song.title.replace(/[^\p{L}\p{N}]+/gu, '-')}.txt`, songToText(song, active, { transpose: song.practice.transpose, simplify: song.practice.simplify }), 'text/plain')}>
              Exporter en texte
            </button>
          )}
          <button type="button" className="btn danger" onClick={() => setConfirmDelete(true)}>Supprimer le morceau</button>
        </div>
        {confirmDelete && (
          <div className="confirm" role="alertdialog" aria-labelledby="del-title">
            <h4 id="del-title">Supprimer « {song.title} » et ses {versions.length} version{versions.length > 1 ? 's' : ''} ?</h4>
            <p className="warn">C’est définitif, sauf si tu as un export récent. Les fichiers audio du morceau sont aussi effacés.</p>
            <div className="row">
              <button type="button" className="btn danger" onClick={async () => { await deleteSong(db, song.id); navigate('/morceaux'); }}>Supprimer</button>
              <button type="button" className="btn" onClick={() => setConfirmDelete(false)}>Annuler</button>
            </div>
          </div>
        )}
      </section>
    </article>
  );
}
