import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../../data/db';
import { updateSettings } from '../../data/settings';
import { useMicFrames } from '../../audio/mic';
import { rms, toDb } from '../../audio/yin';
import { useSettings } from '../../app/useSettings';
import { BackLink } from '../../ui/BackLink';
import { summarizeCalibration, type CalibrationSummary } from './calibration';

type Phase = 'pret' | 'silence' | 'jeu' | 'fini' | 'echec';
const SILENCE_MS = 3000;
const PLAY_MS = 6000;
const dateFmt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

export function CalibrationPage() {
  const settings = useSettings();
  const [phase, setPhase] = useState<Phase>('pret');
  const [remaining, setRemaining] = useState(0);
  const [summary, setSummary] = useState<CalibrationSummary | null>(null);
  const st = useRef({ phase: 'pret' as Phase, start: 0, silence: [] as number[], playing: [] as number[] });

  const mic = useMicFrames(phase === 'silence' || phase === 'jeu', (f) => {
    const s = st.current;
    if (s.phase !== 'silence' && s.phase !== 'jeu') return;
    if (!s.start) s.start = f.t;
    const level = toDb(rms(f.buf));
    const elapsed = f.t - s.start;
    if (s.phase === 'silence') {
      s.silence.push(level);
      setRemaining(Math.ceil((SILENCE_MS - elapsed) / 1000));
      if (elapsed >= SILENCE_MS) {
        s.phase = 'jeu';
        s.start = f.t;
        setPhase('jeu');
      }
    } else {
      s.playing.push(level);
      setRemaining(Math.ceil((PLAY_MS - elapsed) / 1000));
      if (elapsed >= PLAY_MS) {
        const result = summarizeCalibration(s.silence, s.playing);
        setSummary(result);
        if (result) {
          void updateSettings(db, { calibration: { at: new Date().toISOString(), inputLevelDb: result.inputLevelDb, noiseFloorDb: result.noiseFloorDb } });
          s.phase = 'fini';
          setPhase('fini');
        } else {
          s.phase = 'echec';
          setPhase('echec');
        }
      }
    }
  });

  function start() {
    st.current = { phase: 'silence', start: 0, silence: [], playing: [] };
    setSummary(null);
    setPhase('silence');
  }

  const cal = settings.calibration;

  return (
    <>
      <BackLink to="/outils/diagnostic" label="Vérifier mon jeu" />
      <h2>Étalonnage du micro</h2>
      <p>En 10 secondes, l’appli mesure le bruit de ta pièce puis le niveau de ta guitare. Elle s’en sert pour reconnaître une attaque et juger une corde étouffée.</p>
      {cal && phase === 'pret' && (
        <p className="muted">
          Dernier étalonnage le {dateFmt.format(new Date(cal.at))} : silence {Math.round(cal.noiseFloorDb)} dB, guitare {Math.round(cal.inputLevelDb)} dB. Refais-le si tu changes de pièce, d’ampli ou de volume.
        </p>
      )}
      <section className="card">
        {phase === 'pret' && (
          <ol>
            <li>Son clair, gain bas, sans effet ; volume de jeu habituel.</li>
            <li>Pose le téléphone à 20 à 50 cm du haut-parleur de l’ampli.</li>
            <li>Lance, reste silencieux 3 secondes, puis joue la corde de La à vide plusieurs fois.</li>
          </ol>
        )}
        {mic.error && <p role="alert" className="error">{mic.error}</p>}
        {phase === 'silence' && <p role="status" className="big-prompt">Silence… {Math.max(0, remaining)} s</p>}
        {phase === 'jeu' && <p role="status" className="big-prompt">Joue la corde de La à vide, plusieurs fois… {Math.max(0, remaining)} s</p>}
        {phase === 'fini' && summary && (
          <div role="status">
            <p className={summary.quality === 'insuffisant' || summary.quality === 'limite' ? 'warn' : 'ok'}>
              <strong>Étalonnage enregistré.</strong> Écart guitare / silence : {summary.marginDb} dB ({summary.quality}).
            </p>
            <p>{summary.advice}</p>
            <p className="muted small">Silence : {Math.round(summary.noiseFloorDb)} dB · guitare : {Math.round(summary.inputLevelDb)} dB</p>
          </div>
        )}
        {phase === 'echec' && (
          <div role="alert">
            <p className="error"><strong>Aucune note entendue nettement au-dessus du silence.</strong></p>
            <ol>
              <li>Le volume de l’ampli est trop bas ou le téléphone trop loin : rapproche-le du haut-parleur.</li>
              <li>La guitare n’est pas branchée ou le volume de la guitare est à zéro.</li>
              <li>La pièce est bruyante : coupe la source de bruit et recommence.</li>
            </ol>
          </div>
        )}
        {(phase === 'pret' || phase === 'fini' || phase === 'echec') && (
          <button type="button" className="btn primary big" onClick={start}>
            {phase === 'pret' ? 'Lancer l’étalonnage' : 'Recommencer'}
          </button>
        )}
        {(phase === 'silence' || phase === 'jeu') && (
          <button type="button" className="btn danger" onClick={() => { st.current.phase = 'pret'; setPhase('pret'); }}>Annuler</button>
        )}
      </section>
      {phase === 'fini' && <p><Link to="/outils/diagnostic">Vérifier un accord</Link></p>}
    </>
  );
}

