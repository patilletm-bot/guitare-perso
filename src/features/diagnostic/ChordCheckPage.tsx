import { useCallback, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { db } from '../../data/db';
import { getChord } from '../../content/chords';
import { getTuning } from '../../music/tunings';
import { midiName } from '../../music/notes';
import { playNotes } from '../../audio/pluck';
import { BackLink } from '../../ui/BackLink';
import { ChordDiagram } from '../../ui/ChordDiagram';
import { NotFound } from '../../ui/NotFound';
import { Icon } from '../../ui/Icon';
import { useSettings } from '../../app/useSettings';
import { useWakeLock } from '../../platform/wakeLock';
import { signalIssues } from '../../music/tuner';
import type { StringResult } from '../../data/types';
import { diagnose, summarizeOutcomes, type StringOutcome } from './diagnose';
import { DiagnosisList } from './DiagnosisList';
import { RESULT_LABELS, saveCheck } from './checks';
import { useStringCheck, type CheckTarget } from './useStringCheck';

type Mode = 'micro' | 'oreille';

function ResultChip({ result, cents, confidence }: { result: StringResult | null; cents?: number | null; confidence?: number }) {
  if (!result) return <span className="chip muted">À jouer</span>;
  return (
    <span className={`chip result-${result}`}>
      {RESULT_LABELS[result]}
      {cents !== null && cents !== undefined && ` · ${cents > 0 ? '+' : ''}${Math.round(cents)} c`}
      {confidence !== undefined && result !== 'manquante' && ` · ${Math.round(confidence * 100)} %`}
    </span>
  );
}

const SELF_OPTIONS: { value: StringResult; label: string }[] = [
  { value: 'juste', label: 'Sonne clair' },
  { value: 'etouffee', label: 'Étouffée ou frise' },
  { value: 'fausse', label: 'Sonne faux' },
  { value: 'manquante', label: 'Ne sonne pas' },
];

export function ChordCheckPage() {
  const { chordId = '' } = useParams();
  const shape = getChord(decodeURIComponent(chordId));
  const settings = useSettings();
  const tuning = getTuning(settings.preferredTuning);
  const flats = tuning.id === 'demi-ton-bas';
  const [mode, setMode] = useState<Mode>('micro');
  const [saved, setSaved] = useState(false);
  const [self, setSelf] = useState<Record<number, StringResult>>({});
  const [showSelf, setShowSelf] = useState(false);

  const targets: CheckTarget[] = useMemo(
    () => (shape ? shape.frets.flatMap((f, index) => (f >= 0 ? [{ index, midi: tuning.strings[index]! + f }] : [])) : []),
    [shape, tuning],
  );

  const onDone = useCallback(
    (outcomes: (StringOutcome & { confidence: number })[]) => {
      if (!shape) return;
      const d = diagnose(shape, outcomes, tuning.strings);
      void saveCheck(db, { kind: 'accord', target: shape.id, outcomes, causeId: d[0]?.id ?? null }).then(() => setSaved(true));
    },
    [shape, tuning],
  );

  const check = useStringCheck(targets, settings.calibration, onDone);
  useWakeLock(check.phase === 'silence' || check.phase === 'ecoute');

  if (!shape) return <NotFound back="/outils/accords" />;
  const muted = shape.frets.flatMap((f, i) => (f < 0 ? [6 - i] : []));
  const byIndex = new Map(check.outcomes.map((o) => [o.index, o]));
  const diagnoses = check.phase === 'fini' ? diagnose(shape, check.outcomes, tuning.strings) : [];
  const selfOutcomes: StringOutcome[] = targets.filter((t) => self[t.index]).map((t) => ({ index: t.index, result: self[t.index]!, cents: null, heardMidi: null }));
  const selfDiagnoses = showSelf ? diagnose(shape, selfOutcomes, tuning.strings) : [];
  const currentTarget = targets[check.current];
  const listening = check.phase === 'silence' || check.phase === 'ecoute';
  const uncertain = check.outcomes.some((o) => o.result === 'incertaine');

  return (
    <article>
      <BackLink to={`/outils/accords/${encodeURIComponent(shape.id)}`} label={shape.symbol} />
      <h2>Vérifier {shape.symbol} · {shape.label}</h2>
      <div className="chord-hero">
        <ChordDiagram shape={shape} leftHanded={settings.leftHanded} size={160} />
        <div>
          <p className="muted small">On vérifie une corde à la fois : c’est fiable même avec un micro de téléphone.</p>
          {muted.length > 0 && <p className="muted small">Ne joue pas {muted.length > 1 ? `les cordes ${muted.join(', ')}` : `la corde ${muted[0]}`} (x).</p>}
        </div>
      </div>
      <fieldset className="segmented">
        <legend>Méthode</legend>
        <label className="segment">
          <input type="radio" name="mode" checked={mode === 'micro'} onChange={() => setMode('micro')} disabled={listening} />
          <span>Au micro</span>
        </label>
        <label className="segment">
          <input type="radio" name="mode" checked={mode === 'oreille'} onChange={() => { check.stop(); setMode('oreille'); }} />
          <span>Sans micro</span>
        </label>
      </fieldset>

      {mode === 'micro' ? (
        <>
          <section className="card check-panel" aria-label="Vérification au micro">
            {check.phase === 'off' && (
              <>
                <p>Forme l’accord, puis joue les cordes <strong>une par une</strong>, de la plus grave à la plus aiguë, quand l’appli te les demande. Laisse sonner chaque corde.</p>
                {!settings.calibration && <p className="muted small">Conseil : fais d’abord l’<Link to="/outils/diagnostic/etalonnage">étalonnage du micro</Link> (30 secondes) pour des verdicts plus sûrs.</p>}
                <p className="muted small">Le micro ne s’allume qu’à l’appui sur le bouton et se coupe à la fin. Rien n’est enregistré ni envoyé.</p>
              </>
            )}
            {check.mic.error && <p role="alert" className="error">{check.mic.error}</p>}
            {listening && (
              <div role="status" aria-live="polite" className="check-prompt">
                {check.phase === 'silence' ? (
                  <p><strong>Silence une seconde…</strong> Pose l’accord sans jouer.</p>
                ) : currentTarget ? (
                  <p className="big-prompt">
                    Joue la corde {6 - currentTarget.index} : <strong>{midiName(currentTarget.midi, flats)}</strong>
                    {shape.frets[currentTarget.index]! > 0 ? ` (case ${shape.frets[currentTarget.index]})` : ' (à vide)'}
                  </p>
                ) : null}
                <p className="muted small">Niveau : {check.levelDb !== null ? Math.round(check.levelDb) : '–'} dB</p>
              </div>
            )}
            <ol className="string-results">
              {targets.map((t, i) => {
                const o = byIndex.get(t.index);
                return (
                  <li key={t.index} className={listening && check.phase === 'ecoute' && i === check.current ? 'current' : ''}>
                    <span>Corde {6 - t.index} · {midiName(t.midi, flats)}</span>
                    <ResultChip result={o?.result ?? null} cents={o?.cents} confidence={o?.confidence} />
                  </li>
                );
              })}
            </ol>
            <div className="row">
              {!listening ? (
                <button type="button" className="btn primary big grow" onClick={() => { setSaved(false); check.start(); }}>
                  {check.phase === 'fini' ? 'Refaire la vérification' : 'Commencer la vérification'}
                </button>
              ) : (
                <>
                  <button type="button" className="btn" onClick={check.skip} disabled={check.phase !== 'ecoute'}>Je n’arrive pas à jouer cette corde</button>
                  <button type="button" className="btn danger" onClick={check.stop}>Arrêter</button>
                </>
              )}
            </div>
          </section>
          {check.phase === 'fini' && (
            <section className="card" aria-label="Bilan">
              <p role="status"><strong>{summarizeOutcomes(check.outcomes)}</strong> {saved && <span className="muted">Vérification enregistrée.</span>}</p>
              {diagnoses.length === 0 && <p className="ok">Accord propre. Prochaine étape : enchaîner avec un autre accord en gardant ce son.</p>}
              {uncertain && (
                <ul className="muted small">
                  {signalIssues(check.levelDb ?? -90, 0.5, settings.calibration?.noiseFloorDb ?? null).map((i) => <li key={i.cause}>{i.cause} {i.fix}</li>)}
                </ul>
              )}
            </section>
          )}
          <DiagnosisList diagnoses={diagnoses} />
        </>
      ) : (
        <>
          <section className="card" aria-label="Vérification à l’oreille">
            <p>Forme l’accord et joue chaque corde seule. Compare avec la note de référence, puis dis comment elle sonne.</p>
            <ol className="self-check">
              {targets.map((t) => (
                <li key={t.index}>
                  <div className="row">
                    <strong className="grow">Corde {6 - t.index} · {midiName(t.midi, flats)}</strong>
                    <button type="button" className="btn small" onClick={() => playNotes([t.midi], 0, 0.8)} aria-label={`Écouter la note attendue sur la corde ${6 - t.index}`}><Icon name="play" size={18} /> Référence</button>
                  </div>
                  <fieldset className="segmented compact">
                    <legend className="sr-only">Corde {6 - t.index}</legend>
                    {SELF_OPTIONS.map((opt) => (
                      <label key={opt.value} className="segment">
                        <input type="radio" name={`self-${t.index}`} checked={self[t.index] === opt.value} onChange={() => { setSelf((s) => ({ ...s, [t.index]: opt.value })); setShowSelf(false); }} aria-label={`Corde ${6 - t.index} : ${opt.label}`} />
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </fieldset>
                </li>
              ))}
            </ol>
            <button type="button" className="btn primary" onClick={() => setShowSelf(true)} disabled={selfOutcomes.length < targets.length}>
              Voir le diagnostic
            </button>
            {selfOutcomes.length < targets.length && <p className="muted small">Réponds pour chaque corde ({selfOutcomes.length} sur {targets.length}).</p>}
            {showSelf && selfDiagnoses.length === 0 && <p role="status" className="ok">Toutes les cordes sonnent : accord propre.</p>}
          </section>
          <DiagnosisList diagnoses={selfDiagnoses} />
        </>
      )}
      <p><Link to="/outils/diagnostic/posture">Auto-vérification de posture</Link></p>
    </article>
  );
}
