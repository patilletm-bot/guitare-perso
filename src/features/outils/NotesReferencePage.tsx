import { BackLink } from '../../ui/BackLink';
import { useSettings } from '../../app/useSettings';
import { getTuning } from '../../music/tunings';
import { ReferenceNotes } from './ReferenceNotes';
import { TuningSelect } from './TuningSelect';

export function NotesReferencePage() {
  const settings = useSettings();
  const tuning = getTuning(settings.preferredTuning);
  return (
    <>
      <BackLink to="/outils" label="Outils" />
      <h2>Notes de référence</h2>
      <p className="muted">Sons de corde synthétisés sur l’appareil, au La 440 Hz. Joue la note, puis la corde, et écoute si les deux sons « battent » : plus les battements ralentissent, plus tu es proche.</p>
      <TuningSelect />
      <ReferenceNotes tuning={tuning} />
    </>
  );
}
