import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../../data/db';
import { getTuning } from '../../music/tunings';
import { midiName } from '../../music/notes';
import { playNotes } from '../../audio/pluck';
import { BackLink } from '../../ui/BackLink';
import { Icon } from '../../ui/Icon';
import { useSettings } from '../../app/useSettings';
import { useWakeLock } from '../../platform/wakeLock';
import { diagnose, type CheckedShape } from './diagnose';
import { DiagnosisList } from './DiagnosisList';
import { RESULT_LABELS, saveCheck } from './checks';
import { useStringCheck, type MeasuredOutcome } from './useStringCheck';

/** Vérification d'une note seule (une corde, une case) : justesse en cents, tenue, confiance. */
export function NoteCheckPage() {
  const settings = useSettings();
  const tuning = getTuning(settings.preferredTuning);
  const flats = tuning.id === 'demi-ton-bas';
  const [stringNo, setStringNo] = useState(3);
  const [fret, setFret] = useState(2);
  const index = 6 - stringNo;
  const midi = tuning.strings[index]! + fret;
  const shape: CheckedShape = useMemo(() => {
    const frets = [-1, -1, -1, -1, -1, -1];
    const fingers = [0, 0, 0, 0, 0, 0];
    frets[index] = fret;
    fingers[index] = fret > 0 ? 1 : 0;
    return { frets, fingers };
  }, [index, fret]);
  const targets = useMemo(() => [{ index, midi }], [index, midi]);

  const onDone = useCallback(
    (outcomes: MeasuredOutcome[]) => {
      const d = diagnose(shape, outcomes, tuning.strings);
      void saveCheck(db, { kind: 'note', target: `corde ${stringNo}, case ${fret}`, outcomes, causeId: d[0]?.id ?? null });
    },
    [shape, tuning, stringNo, fret],
  );
  const check = useStringCheck(targets, settings.calibration, onDone);
  const listening = check.phase === 'silence' || check.phase === 'ecoute';
  useWakeLock(listening);
  const outcome = check.phase === 'fini' ? check.outcomes[0] : undefined;
  const diagnoses = outcome ? diagnose(shape, check.outcomes, tuning.strings) : [];

  return (
    <>
      <BackLink to="/outils/diagnostic" label="Vérifier mon jeu" />
      <h2>Vérifier une note</h2>
      <p className="muted">Utile pour une case qui frise, un doigt qui étouffe, ou la justesse d’un bend.</p>
      <div className="row">
        <div className="field grow">
          <label htmlFor="note-string">Corde</label>
          <select id="note-string" value={stringNo} disabled={listening} onChange={(e) => setStringNo(Number(e.target.value))}>
            {[6, 5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>Corde {n} ({midiName(tuning.strings[6 - n]!, flats)} à vide)</option>
            ))}
          </select>
        </div>
        <div className="field grow">
          <label htmlFor="note-fret">Case</label>
          <select id="note-fret" value={fret} disabled={listening} onChange={(e) => setFret(Number(e.target.value))}>
            {Array.from({ length: 16 }, (_, f) => (
              <option key={f} value={f}>{f === 0 ? 'À vide' : `Case ${f}`}</option>
            ))}
          </select>
        </div>
      </div>
      <section className="card check-panel">
        <p className="big-prompt">Note attendue : <strong>{midiName(midi, flats)}</strong></p>
        <button type="button" className="btn small" onClick={() => playNotes([midi], 0, 0.8)}><Icon name="play" size={18} /> Écouter la note attendue</button>
        {check.mic.error && <p role="alert" className="error">{check.mic.error}</p>}
        {listening && (
          <p role="status" aria-live="polite">
            {check.phase === 'silence' ? 'Silence une seconde…' : `Joue la note maintenant et laisse-la sonner.`}
          </p>
        )}
        {outcome && (
          <div role="status" className="note-verdict">
            <p className={`tuner-verdict ${outcome.result === 'juste' ? 'juste' : 'trop-bas'}`}>
              <strong>{RESULT_LABELS[outcome.result]}</strong>
              {outcome.cents !== null && ` · ${outcome.cents > 0 ? '+' : ''}${Math.round(outcome.cents)} cents`}
              {outcome.result !== 'manquante' && ` · confiance ${Math.round(outcome.confidence * 100)} %`}
            </p>
            {outcome.heardMidi !== null && outcome.heardMidi !== midi && <p>Entendu : {midiName(outcome.heardMidi, flats)}.</p>}
            {outcome.result === 'incertaine' && <p>Mesure trop incertaine pour juger : pas de verdict. Vérifie le son puis recommence.</p>}
          </div>
        )}
        <div className="row">
          {!listening ? (
            <button type="button" className="btn primary big grow" onClick={check.start}>{outcome ? 'Rejouer la note' : 'Écouter ma note'}</button>
          ) : (
            <button type="button" className="btn danger" onClick={check.stop}>Arrêter</button>
          )}
        </div>
        <p className="muted small">Le micro ne s’allume qu’à l’appui et se coupe dès le verdict. Rien n’est enregistré ni envoyé.</p>
      </section>
      <DiagnosisList diagnoses={diagnoses} />
      {!settings.calibration && <p className="muted small">Pas encore d’<Link to="/outils/diagnostic/etalonnage">étalonnage</Link> : les verdicts restent possibles, mais moins sûrs.</p>}
    </>
  );
}
