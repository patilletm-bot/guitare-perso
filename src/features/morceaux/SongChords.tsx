import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router-dom';
import { useSettings } from '../../app/useSettings';
import { db } from '../../data/db';
import type { Song, SongSection } from '../../data/types';
import { ChordDiagram } from '../../ui/ChordDiagram';
import { Icon } from '../../ui/Icon';
import { learningGuide, songChord } from './songGuide';

/** Schéma de chaque accord du morceau, dans la forme à jouer pour son accordage. */
export function SongChords({ chords, tuning }: { chords: string[]; tuning: Song['tuning'] }) {
  const settings = useSettings();
  const progress = useLiveQuery(() => db.chordProgress.toArray(), []) ?? [];
  const mastered = new Set(progress.filter((p) => p.mastered).map((p) => p.chordId));
  return (
    <ul className="chord-grid song-chords" aria-label="Accords du morceau">
      {chords.map((symbol) => {
        const c = songChord(symbol, tuning);
        const body = (
          <>
            {c.shape ? <ChordDiagram shape={c.shape} leftHanded={settings.leftHanded} size={110} /> : null}
            <span className="chord-symbol">
              {symbol}
              {c.shape && mastered.has(c.shape.id) && <Icon name="check" size={18} />}
            </span>
            {c.shape ? <span className="muted small">{c.note ?? c.shape.tip}</span> : <span className="muted small">Pas de schéma dans la bibliothèque pour cet accord.</span>}
            {c.simpler && <span className="small">Plus facile : {c.simpler.symbol}</span>}
          </>
        );
        return (
          <li key={symbol}>
            {c.fromLibrary && c.shape ? (
              <Link to={`/outils/accords/${encodeURIComponent(c.shape.id)}`} className="chord-tile">{body}</Link>
            ) : (
              <div className="chord-tile">{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Guide pas à pas pour apprendre le morceau. */
export function SongGuide({ song, sections }: { song: Song; sections: SongSection[] }) {
  const progress = useLiveQuery(() => db.chordProgress.toArray(), []) ?? [];
  const mastered = new Set(progress.filter((p) => p.mastered).map((p) => p.chordId));
  const steps = learningGuide(song, sections, mastered);
  return (
    <ol className="guide-steps">
      {steps.map((s) => (
        <li key={s.title}>
          <strong>{s.title}</strong>
          {s.lines.map((l) => <p key={l}>{l}</p>)}
        </li>
      ))}
    </ol>
  );
}
