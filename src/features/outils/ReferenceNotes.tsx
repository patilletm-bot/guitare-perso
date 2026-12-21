import { useEffect, useState } from 'react';
import type { Tuning } from '../../music/tunings';
import { midiName, mod12, frenchName } from '../../music/notes';
import { playNotes } from '../../audio/pluck';

/** Notes de référence synthétisées pour accorder à l'oreille, une corde à la fois ou en boucle. */
export function ReferenceNotes({ tuning }: { tuning: Tuning }) {
  const flats = tuning.id === 'demi-ton-bas';
  const [loop, setLoop] = useState<number | null>(null);

  useEffect(() => {
    if (loop === null) return;
    const midi = tuning.strings[loop]!;
    playNotes([midi], 0, 0.8);
    const t = setInterval(() => playNotes([midi], 0, 0.8), 2200);
    return () => clearInterval(t);
  }, [loop, tuning]);

  useEffect(() => setLoop(null), [tuning]);

  return (
    <div className="ref-notes">
      <div className="string-grid" role="group" aria-label="Jouer une note de référence">
        {tuning.strings.map((m, i) => (
          <button
            key={i}
            type="button"
            className="btn"
            onClick={() => playNotes([m], 0, 0.8)}
            aria-label={`Jouer la corde ${6 - i}, ${midiName(m, flats)}`}
          >
            <strong>{midiName(m, flats)}</strong>
            <span className="muted small block">corde {6 - i}</span>
          </button>
        ))}
      </div>
      <div className="field">
        <label htmlFor="ref-loop">Répéter une note en boucle</label>
        <select id="ref-loop" value={loop ?? ''} onChange={(e) => setLoop(e.target.value === '' ? null : Number(e.target.value))}>
          <option value="">Non</option>
          {tuning.strings.map((m, i) => (
            <option key={i} value={i}>
              Corde {6 - i} · {midiName(m, flats)} ({frenchName(mod12(m))})
            </option>
          ))}
        </select>
      </div>
      <button type="button" className="btn" onClick={() => playNotes([...tuning.strings], 0.35, 0.8)}>
        Jouer les 6 cordes à la suite
      </button>
    </div>
  );
}
