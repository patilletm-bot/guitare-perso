import { useMemo, useState } from 'react';
import type { SongVersion } from '../../data/types';
import { ACTION_LABELS, REVERT_LABELS, changeKey, parseTab, type ChangeAction } from './tabParser';
import { SongLines } from './SongLines';
import { readFileAsText } from '../../platform/files';
import { getTuning } from '../../music/tunings';

export interface EditorState {
  rawText: string;
  reverted: Set<string>;
  source: string;
  label: string;
  reliability: SongVersion['reliability'];
}

interface Props {
  state: EditorState;
  onChange: (next: EditorState) => void;
}

const RELIABILITY_HELP = ['Sûrement fausse', 'Douteuse', 'Correcte à vérifier', 'Fiable', 'Vérifiée à l’oreille'];

/** Saisie du texte, aperçu du nettoyage et liste des transformations, chacune annulable. */
export function ImportEditor({ state, onChange }: Props) {
  const parsed = useMemo(() => parseTab(state.rawText, { reverted: state.reverted }), [state.rawText, state.reverted]);
  const [fileError, setFileError] = useState('');
  const set = (patch: Partial<EditorState>) => onChange({ ...state, ...patch });
  const toggle = (key: string) => {
    const next = new Set(state.reverted);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    set({ reverted: next });
  };

  return (
    <>
      <div className="field">
        <label htmlFor="raw">Texte de la tablature (copier-coller)</label>
        <textarea id="raw" className="mono" rows={10} value={state.rawText} onChange={(e) => set({ rawText: e.target.value })} spellCheck={false}
          placeholder="Colle ici les accords ou la tablature copiés depuis un site, un PDF ou tes notes." />
      </div>
      <div className="row">
        <label className="btn small file-pick">
          Ouvrir un fichier texte
          <input type="file" accept=".txt,.tab,.crd,.chopro,.cho,.pro,text/plain" className="sr-only"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (!f) return;
              if (f.size > 512 * 1024) { setFileError('Fichier trop gros pour une tablature texte (plus de 512 Ko).'); return; }
              const text = await readFileAsText(f);
              if (/\u0000/.test(text)) { setFileError('Ce fichier n’est pas du texte (un fichier Guitar Pro, par exemple). Ouvre-le dans son appli et copie la tablature en texte.'); return; }
              setFileError('');
              set({ rawText: text.replace(/\r\n/g, '\n'), source: state.source || f.name });
            }} />
        </label>
        <span className="muted small">.txt, .tab, .crd ou ChordPro. Le fichier est lu sur ton téléphone, rien n’est envoyé.</span>
      </div>
      {fileError && <p role="alert" className="error">{fileError}</p>}
      <div className="form-grid">
        <div className="field">
          <label htmlFor="label">Nom de la version</label>
          <input id="label" type="text" value={state.label} onChange={(e) => set({ label: e.target.value })} placeholder="Version simple, version officielle…" />
        </div>
        <div className="field">
          <label htmlFor="source">Source</label>
          <input id="source" type="text" value={state.source} onChange={(e) => set({ source: e.target.value })} placeholder="Site, livre, ami…" />
        </div>
      </div>
      <fieldset className="segmented">
        <legend>Fiabilité estimée par toi</legend>
        {([1, 2, 3, 4, 5] as const).map((n) => (
          <label key={n} className="segment">
            <input type="radio" name="reliability" aria-label={`${n} sur 5 : ${RELIABILITY_HELP[n - 1]}`} checked={state.reliability === n} onChange={() => set({ reliability: n })} />
            <span aria-hidden="true">{'★'.repeat(n)}</span>
          </label>
        ))}
        <label className="segment">
          <input type="radio" name="reliability" checked={state.reliability === null} onChange={() => set({ reliability: null })} />
          <span>Je ne sais pas</span>
        </label>
      </fieldset>
      <p className="muted small">{state.reliability ? RELIABILITY_HELP[state.reliability - 1] : 'Tu pourras l’évaluer après l’avoir jouée.'}</p>

      {state.rawText.trim() && (
        <>
          <section className="card" aria-labelledby="detected">
            <h3 id="detected">Ce que j’ai reconnu</h3>
            <ul>
              <li>Accords : {parsed.chords.length ? parsed.chords.join(' ') : 'aucun'}</li>
              {parsed.meta.capo !== null && <li>Capodastre : case {parsed.meta.capo}</li>}
              {parsed.meta.tuning && <li>Accordage : {getTuning(parsed.meta.tuning).label}</li>}
              {parsed.meta.key && <li>Tonalité : {parsed.meta.key}</li>}
              <li>Sections : {parsed.sections.filter((s) => s.name).map((s) => s.name).join(', ') || 'aucune'}</li>
            </ul>
            {parsed.unknownChordTokens.length > 0 && (
              <p className="warn">Mots qui ressemblent à des accords mais que je ne reconnais pas, laissés tels quels : {parsed.unknownChordTokens.join(' ')}</p>
            )}
          </section>

          <section className="card" aria-labelledby="changes">
            <h3 id="changes">Transformations ({parsed.changes.length})</h3>
            {parsed.changes.length === 0 && <p className="muted">Aucune : le texte est gardé tel quel.</p>}
            <ul className="list">
              {parsed.changes.map((c) => {
                const key = changeKey(c);
                const action = c.action as ChangeAction;
                return (
                  <li key={key} className={`change${c.reverted ? ' reverted' : ''}`}>
                    <div className="grow">
                      <strong>Ligne {c.line} · {ACTION_LABELS[action]}</strong>
                      {c.before && <code className="block mono">{c.before}</code>}
                      {c.reverted && <span className="muted small block">Annulée</span>}
                    </div>
                    <button type="button" className="btn small" aria-pressed={c.reverted} onClick={() => toggle(key)}>
                      {c.reverted ? 'Rétablir' : REVERT_LABELS[action]}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="card" aria-labelledby="preview">
            <h3 id="preview">Aperçu</h3>
            <SongLines sections={parsed.sections} />
          </section>
        </>
      )}
    </>
  );
}
