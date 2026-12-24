import { useState } from 'react';
import { ALL_ROOTS, frenchName, mod12, noteName, prefersFlats } from '../../music/notes';
import { getScaleType, scaleAscending, scaleOnFretboard, scalePitchClasses, SCALE_TYPES } from '../../music/scales';
import { getTuning } from '../../music/tunings';
import { playNotes } from '../../audio/pluck';
import { BackLink } from '../../ui/BackLink';
import { Fretboard } from '../../ui/Fretboard';
import { Icon } from '../../ui/Icon';
import { useSettings } from '../../app/useSettings';

export function GammesPage() {
  const settings = useSettings();
  const [root, setRoot] = useState(9);
  const [scaleId, setScaleId] = useState('penta-mineure');
  const [labels, setLabels] = useState<'notes' | 'degres'>('notes');
  const [maxFret, setMaxFret] = useState(15);
  const type = getScaleType(scaleId);
  const tuning = getTuning(settings.preferredTuning);
  const minor = scaleId === 'penta-mineure' || scaleId === 'mineure' || scaleId === 'blues';
  const flats = prefersFlats(root, minor);
  const notes = scaleOnFretboard(root, type, tuning.strings, maxFret);
  // Fondamentale la plus grave jouable sur la corde grave.
  const lowRoot = tuning.strings[0] + mod12(root - tuning.strings[0]);

  return (
    <>
      <BackLink to="/outils" label="Outils" />
      <h2>Gammes sur le manche</h2>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="scale-root">Tonalité</label>
          <select id="scale-root" value={root} onChange={(e) => setRoot(Number(e.target.value))}>
            {ALL_ROOTS.map((pc) => (
              <option key={pc} value={pc}>{noteName(pc, prefersFlats(pc, minor))} ({frenchName(pc)})</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="scale-type">Gamme</label>
          <select id="scale-type" value={scaleId} onChange={(e) => setScaleId(e.target.value)}>
            {SCALE_TYPES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </div>
      </div>
      <fieldset className="segmented">
        <legend>Afficher</legend>
        {(['notes', 'degres'] as const).map((l) => (
          <label key={l} className="segment">
            <input type="radio" name="labels" checked={labels === l} onChange={() => setLabels(l)} />
            <span>{l === 'notes' ? 'Noms des notes' : 'Degrés'}</span>
          </label>
        ))}
      </fieldset>
      <fieldset className="segmented">
        <legend>Étendue</legend>
        {[12, 15, 22].map((n) => (
          <label key={n} className="segment">
            <input type="radio" name="maxFret" checked={maxFret === n} onChange={() => setMaxFret(n)} />
            <span>{n} cases</span>
          </label>
        ))}
      </fieldset>
      <p>
        <strong>{type.label} de {noteName(root, flats)}</strong> : {scalePitchClasses(root, type).map((pc, i) => `${noteName(pc, flats)} (${type.degrees[i]})`).join(' · ')}
      </p>
      <Fretboard notes={notes} maxFret={maxFret} labels={labels} leftHanded={settings.leftHanded} preferFlats={flats} />
      <p className="muted small">Corde aiguë en haut, comme en tablature. Les fondamentales sont dans un carré plein. Accordage : {tuning.label}.</p>
      <button type="button" className="btn primary" onClick={() => playNotes(scaleAscending(lowRoot, type), 0.35)}><Icon name="play" /> Écouter la gamme</button>
    </>
  );
}
