import { useMemo, useState } from 'react';
import { isChord, simplifyChord, suggestCapo, transposeChord } from '../../music/chords';
import { BackLink } from '../../ui/BackLink';

const TOKEN_RE = /[^\s|,;]+/g;

export function TransposeurPage() {
  const [input, setInput] = useState('A Bm D A');
  const [shift, setShift] = useState(0);
  const tokens = useMemo(() => input.match(TOKEN_RE) ?? [], [input]);
  const chords = tokens.filter(isChord);
  const unknown = tokens.filter((t) => !isChord(t));
  const transposed = chords.map((c) => transposeChord(c, shift));
  const capos = suggestCapo(transposed).filter((c) => c.capo > 0 && c.openCount > 0).slice(0, 3);
  const simplifications = [...new Set(transposed)].map(simplifyChord).filter((s) => s !== null);

  return (
    <>
      <BackLink to="/outils" label="Outils" />
      <h2>Transposeur et capodastre</h2>
      <div className="field">
        <label htmlFor="chords-in">Accords (séparés par des espaces)</label>
        <input id="chords-in" type="text" value={input} onChange={(e) => setInput(e.target.value)} autoCapitalize="characters" spellCheck={false} />
      </div>
      {unknown.length > 0 && <p className="warn">Non reconnus, laissés de côté : {unknown.join(' ')}</p>}
      <div className="field">
        <span className="label">Transposition</span>
        <div className="stepper">
          <button type="button" className="btn" aria-label="Un demi-ton plus bas" onClick={() => setShift((s) => Math.max(-11, s - 1))}>−½</button>
          <output aria-live="polite" className="shift">{shift > 0 ? `+${shift}` : shift} demi-ton{Math.abs(shift) > 1 ? 's' : ''}</output>
          <button type="button" className="btn" aria-label="Un demi-ton plus haut" onClick={() => setShift((s) => Math.min(11, s + 1))}>+½</button>
          {shift !== 0 && <button type="button" className="btn" onClick={() => setShift(0)}>Remettre à 0</button>}
        </div>
      </div>
      <section className="card" aria-live="polite">
        <h3>Résultat</h3>
        <p className="chord-line" data-testid="transpose-result">{transposed.join('  ') || '—'}</p>
        {capos.length > 0 && (
          <>
            <h3>Avec un capodastre</h3>
            <ul>
              {capos.map((c) => (
                <li key={c.capo}>
                  Capo case {c.capo} : joue les formes <strong>{c.shapes.join(' ')}</strong> ({c.openCount} sur {c.shapes.length} en position ouverte)
                </li>
              ))}
            </ul>
          </>
        )}
        {simplifications.length > 0 && (
          <>
            <h3>Simplifications possibles</h3>
            <ul>
              {simplifications.map((s) => (
                <li key={s.from}>
                  <strong>{s.from} → {s.to}</strong> (simplification) : {s.why}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </>
  );
}
