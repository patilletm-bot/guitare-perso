import { useEffect, useId, useRef, useState } from 'react';
import { db } from '../../data/db';
import { updateSettings } from '../../data/settings';
import { useSettings } from '../../app/useSettings';
import {
  buildExport,
  exportFileName,
  ImportError,
  parseExport,
  restoreExport,
  serializeExport,
} from '../../data/exportImport';
import type { ExportFile } from '../../data/schemas';
import type { TextScale, TuningId } from '../../data/types';
import { TUNINGS } from '../../music/tunings';
import { downloadText } from '../../platform/files';
import { getPersistState, requestPersist, type PersistState } from '../../platform/storage';

const TEXT_SCALES: { value: TextScale; label: string }[] = [
  { value: 1, label: 'Normal' },
  { value: 1.15, label: 'Grand' },
  { value: 1.3, label: 'Très grand' },
];

const TABLE_LABELS: Record<string, string> = {
  songs: 'morceaux',
  songVersions: 'versions de tablature',
  playlists: 'playlists',
  sessions: 'séances',
  exerciseProgress: 'exercices suivis',
  lessonProgress: 'leçons suivies',
  chordProgress: 'accords suivis',
  checks: 'contrôles au micro',
};

function formatDate(iso: string | null): string {
  if (!iso) return 'jamais';
  return new Date(iso).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' });
}

function NumberSetting({ label, value, min, max, step, onChange, unit }: {
  label: string; value: number; min: number; max: number; step: number; unit: string; onChange: (v: number) => void;
}) {
  const id = useId();
  const clamp = (v: number) => Math.max(min, Math.min(max, v));
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="stepper">
        <button type="button" className="btn" aria-label={`${label} : diminuer`} onClick={() => onChange(clamp(value - step))}>−</button>
        <input id={id} type="number" inputMode="numeric" min={min} max={max} step={step} value={value}
          onChange={(e) => { const v = Number(e.target.value); if (Number.isFinite(v)) onChange(clamp(Math.round(v))); }} />
        <span className="unit">{unit}</span>
        <button type="button" className="btn" aria-label={`${label} : augmenter`} onClick={() => onChange(clamp(value + step))}>+</button>
      </div>
    </div>
  );
}

type ImportState =
  | { stage: 'idle' }
  | { stage: 'ready'; file: ExportFile; fileName: string }
  | { stage: 'error'; message: string; details: string[] }
  | { stage: 'done'; message: string };

export function ReglagesPage() {
  const settings = useSettings();
  const [persist, setPersist] = useState<PersistState | null>(null);
  const [importState, setImportState] = useState<ImportState>({ stage: 'idle' });
  const [exportMessage, setExportMessage] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    getPersistState().then(setPersist);
  }, []);

  async function handleExport() {
    const now = new Date();
    await updateSettings(db, { lastExportAt: now.toISOString() });
    const file = await buildExport(db, now);
    downloadText(exportFileName(now), serializeExport(file));
    setExportMessage(`Fichier ${exportFileName(now)} enregistré dans tes téléchargements.`);
  }

  async function handleFileChosen(event: React.ChangeEvent<HTMLInputElement>) {
    const chosen = event.target.files?.[0];
    event.target.value = '';
    if (!chosen) return;
    setExportMessage(null);
    try {
      const file = parseExport(await chosen.text());
      setImportState({ stage: 'ready', file, fileName: chosen.name });
    } catch (e) {
      const err = e instanceof ImportError ? e : new ImportError('Lecture du fichier impossible.');
      setImportState({ stage: 'error', message: err.message, details: err.details });
    }
  }

  async function confirmImport(file: ExportFile) {
    try {
      await restoreExport(db, file);
      setImportState({ stage: 'done', message: 'Import terminé : tes données ont été restaurées.' });
    } catch {
      setImportState({ stage: 'error', message: "L'import a échoué. Tes données d'avant sont intactes.", details: [] });
    }
  }

  return (
    <>
      <section className="card" aria-labelledby="affichage">
        <h2 id="affichage">Affichage et guitare</h2>
        <fieldset className="segmented">
          <legend>Taille du texte</legend>
          {TEXT_SCALES.map((s) => (
            <label key={s.value} className="segment">
              <input type="radio" name="textScale" checked={settings.textScale === s.value}
                onChange={() => updateSettings(db, { textScale: s.value })} />
              <span>{s.label}</span>
            </label>
          ))}
        </fieldset>
        <label className="check switch">
          <input type="checkbox" checked={settings.leftHanded} onChange={(e) => updateSettings(db, { leftHanded: e.target.checked })} />
          <span>
            Mode gaucher
            <span className="muted block small">Inverse les schémas d’accords et le manche des gammes.</span>
          </span>
        </label>
        <div className="field">
          <label htmlFor="tuning">Accordage de ta guitare</label>
          <select id="tuning" value={settings.preferredTuning} onChange={(e) => updateSettings(db, { preferredTuning: e.target.value as TuningId })}>
            {TUNINGS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
          <span className="muted block small">Utilisé par l’explorateur de gammes, puis par l’accordeur.</span>
        </div>
      </section>

      <section className="card" aria-labelledby="objectif">
        <h2 id="objectif">Objectif de la semaine</h2>
        <NumberSetting label="Minutes par semaine" value={settings.weeklyGoalMinutes} min={0} max={2000} step={10} unit="min"
          onChange={(v) => updateSettings(db, { weeklyGoalMinutes: v })} />
        <NumberSetting label="Séances par semaine" value={settings.weeklyGoalSessions} min={0} max={30} step={1} unit=""
          onChange={(v) => updateSettings(db, { weeklyGoalSessions: v })} />
      </section>

      <section className="card" aria-labelledby="sauvegarde">
        <h2 id="sauvegarde">Sauvegarde</h2>
        <p>Tes données ne sont que sur ce téléphone. Exporte-les de temps en temps pour ne rien perdre.</p>
        <p className="muted">Dernier export : {formatDate(settings.lastExportAt)}</p>
        <div className="row">
          <button type="button" className="btn primary" onClick={handleExport}>Exporter mes données</button>
          <button type="button" className="btn" onClick={() => fileInput.current?.click()}>Importer une sauvegarde</button>
          <input ref={fileInput} type="file" accept="application/json,.json" hidden data-testid="import-file" onChange={handleFileChosen} />
        </div>
        {exportMessage && <p role="status" className="ok">{exportMessage}</p>}

        {importState.stage === 'ready' && (
          <div className="confirm" role="alertdialog" aria-labelledby="confirm-title">
            <h3 id="confirm-title">Remplacer toutes tes données ?</h3>
            <p>
              Fichier « {importState.fileName} », exporté le {formatDate(importState.file.exportedAt)}. Il contient :
            </p>
            <ul>
              {Object.entries(TABLE_LABELS).map(([table, label]) => (
                <li key={table}>{importState.file.tables[table as keyof ExportFile['tables']].length} {label}</li>
              ))}
            </ul>
            <p className="warn">Tout ce qui est actuellement sur ce téléphone sera remplacé par le contenu du fichier.</p>
            <div className="row">
              <button type="button" className="btn danger" onClick={() => confirmImport(importState.file)}>Remplacer mes données</button>
              <button type="button" className="btn" onClick={() => setImportState({ stage: 'idle' })}>Annuler</button>
            </div>
          </div>
        )}
        {importState.stage === 'error' && (
          <div role="alert" className="error">
            <p>{importState.message}</p>
            {importState.details.length > 0 && (
              <ul>{importState.details.map((d) => <li key={d}><code>{d}</code></li>)}</ul>
            )}
          </div>
        )}
        {importState.stage === 'done' && <p role="status" className="ok">{importState.message}</p>}
      </section>

      <section className="card" aria-labelledby="stockage">
        <h2 id="stockage">Stockage</h2>
        {persist === 'persistant' && <p>Stockage protégé : Android ne videra pas tes données pour faire de la place.</p>}
        {persist === 'non-persistant' && (
          <>
            <p>Android peut vider les données de l’appli s’il manque de place. Tu peux demander à les protéger.</p>
            <button type="button" className="btn" onClick={async () => setPersist(await requestPersist())}>Protéger mes données</button>
          </>
        )}
        {persist === 'indisponible' && <p>Ce navigateur ne permet pas de protéger le stockage : pense à exporter régulièrement.</p>}
      </section>

      <section className="card" aria-labelledby="confidentialite">
        <h2 id="confidentialite">Confidentialité</h2>
        <ul>
          <li>Aucun compte, aucun serveur, aucune publicité, aucune mesure d’audience.</li>
          <li>Tes données restent dans ce téléphone, dans la base locale du navigateur.</li>
          <li>Après l’installation, l’appli fonctionne en mode avion et n’envoie rien sur Internet.</li>
          <li>Le micro (accordeur) ne s’allume que lorsque tu appuies sur « Activer le micro » et se coupe dès que tu quittes la page. Le son est analysé en direct sur le téléphone, jamais enregistré ni envoyé.</li>
        </ul>
        <p className="muted">Guitare perso, version 0.1.0</p>
      </section>
    </>
  );
}
