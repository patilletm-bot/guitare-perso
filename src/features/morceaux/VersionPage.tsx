import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { db } from '../../data/db';
import { BackLink } from '../../ui/BackLink';
import { NotFound } from '../../ui/NotFound';
import { ImportEditor, type EditorState } from './ImportEditor';
import { revertedKeys, updateVersion } from './songs';

export function VersionPage() {
  const { songId = '', versionId = '' } = useParams();
  const navigate = useNavigate();
  const version = useLiveQuery(() => db.songVersions.get(versionId).then((x) => x ?? null), [versionId]);
  const [state, setState] = useState<EditorState | null>(null);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (version && !state) {
      setState({ rawText: version.rawText, reverted: revertedKeys(version.cleanupLog), source: version.source, label: version.label, reliability: version.reliability });
      setNotes(version.personalCorrections);
    }
  }, [version, state]);

  if (version === undefined || (version && !state)) return <p className="muted">Chargement…</p>;
  if (!version || !state) return <NotFound back={`/morceaux/${songId}`} />;

  return (
    <>
      <BackLink to={`/morceaux/${songId}`} label="Retour au morceau" />
      <h2>Corriger « {version.label} »</h2>
      <ImportEditor state={state} onChange={setState} />
      <div className="field">
        <label htmlFor="corrections">Mes corrections (ce que j’ai changé et pourquoi)</label>
        <textarea id="corrections" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Ex. : le 2e accord du refrain est un D, pas un Dm (vérifié à l’oreille)" />
      </div>
      <button type="button" className="btn primary big" onClick={async () => {
        await updateVersion(db, versionId, { ...state, personalCorrections: notes });
        navigate(`/morceaux/${songId}`);
      }}>
        Enregistrer les corrections
      </button>
    </>
  );
}
