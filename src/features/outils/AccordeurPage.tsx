import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BackLink } from '../../ui/BackLink';
import { useSettings } from '../../app/useSettings';
import { getTuning } from '../../music/tunings';
import { midiName } from '../../music/notes';
import { useMicPitch } from '../../audio/mic';
import { MIN_CONFIDENCE, readTuner, signalIssues, tuningAdvice } from '../../music/tuner';
import { useWakeLock } from '../../platform/wakeLock';
import { ReferenceNotes } from './ReferenceNotes';
import { TuningSelect } from './TuningSelect';

const VERDICT_LABEL = { juste: 'Juste', 'trop-bas': 'Trop bas', 'trop-haut': 'Trop haut' } as const;

function Needle({ cents }: { cents: number | null }) {
  const clamped = cents === null ? 0 : Math.max(-50, Math.min(50, cents));
  return (
    <div className="gauge" aria-hidden="true">
      <div className="gauge-zone" />
      <div className="gauge-scale">
        <span>−50</span>
        <span>0</span>
        <span>+50</span>
      </div>
      {cents !== null && <div className={`gauge-needle${Math.abs(cents) <= 5 ? ' ok' : ''}`} style={{ left: `${50 + clamped}%` }} />}
    </div>
  );
}

export function AccordeurPage() {
  const settings = useSettings();
  const tuning = getTuning(settings.preferredTuning);
  const flats = tuning.id === 'demi-ton-bas';
  const [listening, setListening] = useState(false);
  const [fixed, setFixed] = useState<number | null>(null);
  const mic = useMicPitch(listening);
  useWakeLock(listening && mic.status === 'ecoute');

  const reading = mic.reading;
  const r = reading?.freq ? readTuner(reading.freq, tuning, fixed) : null;
  const uncertain = reading !== null && reading.confidence !== null && reading.confidence < MIN_CONFIDENCE && !r;
  const issues = reading && (uncertain || (!r && reading.levelDb > -75)) ? signalIssues(reading.levelDb, reading.confidence, mic.noiseFloorDb) : [];

  return (
    <>
      <BackLink to="/outils" label="Outils" />
      <h2>Accordeur</h2>
      <TuningSelect />
      <fieldset className="segmented">
        <legend>Corde visée</legend>
        <label className="segment">
          <input type="radio" name="string" checked={fixed === null} onChange={() => setFixed(null)} />
          <span>Auto</span>
        </label>
        {tuning.strings.map((m, i) => (
          <label key={i} className="segment">
            <input type="radio" name="string" checked={fixed === i} onChange={() => setFixed(i)} aria-label={`Corde ${6 - i}, ${midiName(m, flats)}`} />
            <span>{6 - i} · {midiName(m, flats)}</span>
          </label>
        ))}
      </fieldset>

      <section className="card tuner" aria-label="Lecture de l'accordeur">
        {!listening && (
          <>
            <p>L’accordeur écoute le micro du téléphone. Il ne s’active que lorsque tu appuies sur le bouton, le son est analysé en direct sur l’appareil et rien n’est enregistré ni envoyé.</p>
            <p className="muted small">Conseil : son clair, sans effet, téléphone près du haut-parleur de l’ampli. Joue une corde à la fois et laisse-la sonner.</p>
          </>
        )}
        {listening && mic.status === 'demande' && <p role="status">Autorise le micro dans la fenêtre du navigateur…</p>}
        {mic.error && <p role="alert" className="error">{mic.error}</p>}
        {listening && mic.status === 'ecoute' && (
          <div role="status" aria-live="polite" className="tuner-readout">
            {r ? (
              <>
                <div className={`tuner-note ${r.verdict}`}>
                  <span className="tuner-note-name">{midiName(r.target.midi, flats)}</span>
                  <span className="tuner-cents">{r.cents > 0 ? '+' : ''}{Math.round(r.cents)} cents</span>
                </div>
                <Needle cents={r.cents} />
                <p className={`tuner-verdict ${r.verdict}`}><strong>{VERDICT_LABEL[r.verdict]}</strong> · corde {6 - r.target.stringIndex}</p>
                <p>{tuningAdvice(r)}</p>
                <p className="muted small">
                  Entendu : {midiName(r.noteMidi, flats)} {r.noteCents > 0 ? '+' : ''}{Math.round(r.noteCents)} cents ({r.freq.toFixed(1)} Hz) · confiance {Math.round((reading!.confidence ?? 0) * 100)} %
                </p>
              </>
            ) : (
              <>
                <div className="tuner-note"><span className="tuner-note-name">–</span></div>
                <Needle cents={null} />
                <p>{uncertain ? `Lecture incertaine (confiance ${Math.round((reading!.confidence ?? 0) * 100)} %) : pas de verdict.` : 'En attente d’une note… joue une corde.'}</p>
              </>
            )}
            <p className="muted small">Niveau d’entrée : {reading ? Math.round(reading.levelDb) : '–'} dB</p>
          </div>
        )}
        {listening && issues.length > 0 && (
          <div className="issues">
            <h3>Causes probables</h3>
            <ol>
              {issues.map((i) => (
                <li key={i.cause}><strong>{i.cause}</strong> {i.fix}</li>
              ))}
            </ol>
          </div>
        )}
        <button type="button" className={`btn big ${listening ? 'danger' : 'primary'}`} onClick={() => setListening((l) => !l)} aria-pressed={listening}>
          {listening ? 'Couper le micro' : 'Activer le micro'}
        </button>
      </section>

      <section className="card" aria-labelledby="ref">
        <h3 id="ref">Notes de référence</h3>
        <p className="muted small">Sans micro : accorde à l’oreille avec ces notes synthétisées.</p>
        <ReferenceNotes tuning={tuning} />
        <p className="muted small"><Link to="/parcours/lecon/j1-accordage">Leçon : accorder la guitare</Link></p>
      </section>
    </>
  );
}
