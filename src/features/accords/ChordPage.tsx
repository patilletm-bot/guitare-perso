import { useLiveQuery } from 'dexie-react-hooks';
import { Link, useParams } from 'react-router-dom';
import { db } from '../../data/db';
import { getChord, type ChordShape } from '../../content/chords';
import { chordTones, parseChord, QUALITIES } from '../../music/chords';
import { frenchName, noteName } from '../../music/notes';
import { shapeMidis } from '../../music/shapes';
import { STANDARD } from '../../music/tunings';
import { playNotes } from '../../audio/pluck';
import { BackLink } from '../../ui/BackLink';
import { ChordDiagram } from '../../ui/ChordDiagram';
import { Difficulty } from '../../ui/Difficulty';
import { Icon } from '../../ui/Icon';
import { NotFound } from '../../ui/NotFound';
import { useSettings } from '../../app/useSettings';
import { toggleChordFlag } from './chordProgress';

function MiniLink({ shape, note }: { shape: ChordShape; note?: string }) {
  return (
    <Link to={`/outils/accords/${encodeURIComponent(shape.id)}`} className="list-item">
      <span className="grow">
        <strong>{shape.symbol}</strong> · {shape.label}
        {note && <span className="muted block">{note}</span>}
      </span>
    </Link>
  );
}

export function ChordPage() {
  const { chordId = '' } = useParams();
  const shape = getChord(decodeURIComponent(chordId));
  const settings = useSettings();
  const progress = useLiveQuery(() => db.chordProgress.get(shape?.id ?? ''), [shape?.id]);
  if (!shape) return <NotFound back="/outils/accords" />;
  const parsed = parseChord(shape.symbol)!;
  const tones = chordTones(parsed);
  const midis = shapeMidis(shape.frets, STANDARD.strings);
  const simpler = shape.simplerId ? getChord(shape.simplerId) : undefined;
  const variants = (shape.variantIds ?? []).filter((id) => id !== shape?.simplerId).map(getChord).filter((c): c is ChordShape => !!c);

  return (
    <article>
      <BackLink to="/outils/accords" label="Accords" />
      <h2>{shape.symbol} · {shape.label}</h2>
      <div className="chord-hero">
        <ChordDiagram shape={shape} leftHanded={settings.leftHanded} size={220} />
        <div>
          <p>
            <strong>Notes :</strong> {tones.map((t) => `${noteName(t)} (${frenchName(t)})`).join(', ')}
          </p>
          <p className="muted">Accord {QUALITIES[parsed.quality]?.label}. Difficulté <Difficulty value={shape.difficulty} max={3} /></p>
          <div className="row">
            <button type="button" className="btn primary" onClick={() => playNotes(midis, 0.035)}><Icon name="play" /> Écouter gratté</button>
            <button type="button" className="btn" onClick={() => playNotes(midis, 0.45)}><Icon name="play" /> Corde par corde</button>
          </div>
          <Link to={`/outils/accords/${encodeURIComponent(shape.id)}/verifier`} className="btn"><Icon name="mic" /> Vérifier cet accord</Link>
          {progress?.lastCheckedAt && <p className="muted small">Dernière vérification : {new Date(progress.lastCheckedAt).toLocaleDateString('fr-FR')}</p>}
        </div>
      </div>
      <section className="card">
        <h3>Conseil</h3>
        <p>{shape.tip}</p>
        {settings.leftHanded && <p className="muted small">Schéma en mode gaucher : la corde grave est à droite.</p>}
      </section>
      {simpler && (
        <section className="card">
          <h3>Version simplifiée</h3>
          <p className="muted small">Une simplification change légèrement le son : elle est faite pour progresser, pas pour remplacer l’accord pour toujours.</p>
          <ul className="list"><li><MiniLink shape={simpler} /></li></ul>
        </section>
      )}
      {variants.length > 0 && (
        <section className="card">
          <h3>Variantes et accords proches</h3>
          <ul className="list">{variants.map((v) => <li key={v.id}><MiniLink shape={v} /></li>)}</ul>
        </section>
      )}
      <section className="card">
        <div className="row">
          <button type="button" className="btn" aria-pressed={!!progress?.favorite} onClick={() => toggleChordFlag(db, shape.id, 'favorite')}>
            <Icon name={progress?.favorite ? 'starFull' : 'star'} /> {progress?.favorite ? 'Favori' : 'Ajouter aux favoris'}
          </button>
          <button type="button" className="btn" aria-pressed={!!progress?.mastered} onClick={() => toggleChordFlag(db, shape.id, 'mastered')}>
            <Icon name="check" /> {progress?.mastered ? 'Maîtrisé' : 'Marquer comme maîtrisé'}
          </button>
        </div>
      </section>
    </article>
  );
}
