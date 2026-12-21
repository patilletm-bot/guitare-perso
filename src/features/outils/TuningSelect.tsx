import { db } from '../../data/db';
import { updateSettings } from '../../data/settings';
import type { TuningId } from '../../data/types';
import { TUNINGS } from '../../music/tunings';
import { useSettings } from '../../app/useSettings';

/** Choix de l'accordage, mémorisé dans les réglages. */
export function TuningSelect() {
  const settings = useSettings();
  return (
    <div className="field">
      <label htmlFor="tuner-tuning">Accordage</label>
      <select id="tuner-tuning" value={settings.preferredTuning} onChange={(e) => void updateSettings(db, { preferredTuning: e.target.value as TuningId })}>
        {TUNINGS.map((t) => (
          <option key={t.id} value={t.id}>{t.label}</option>
        ))}
      </select>
    </div>
  );
}
