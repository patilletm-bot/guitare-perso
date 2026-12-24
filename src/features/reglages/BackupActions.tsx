import { useState } from 'react';
import { db } from '../../data/db';
import { canShareTextFile, downloadText, shareTextFile } from '../../platform/files';
import { markExported, prepareBackup } from './backup';

/** Boutons de sauvegarde : fichier dans les téléchargements, ou envoi vers une autre appli (Drive, mail…). */
export function BackupActions({ label, onDone }: { label: string; onDone?: () => void }) {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function run(send: boolean) {
    setMessage('');
    setError('');
    try {
      const now = new Date();
      const file = await prepareBackup(db, now);
      if (send) {
        if (!(await shareTextFile(file.name.replace(/\.json$/, '.txt'), file.text))) return;
        setMessage('Sauvegarde envoyée.');
      } else {
        downloadText(file.name, file.text);
        setMessage(`Fichier ${file.name} enregistré dans tes téléchargements.`);
      }
      await markExported(db, now);
      onDone?.();
    } catch {
      setError('La sauvegarde n’a pas pu être faite. Réessaie.');
    }
  }

  return (
    <>
      <div className="row">
        <button type="button" className="btn primary" onClick={() => run(false)}>{label}</button>
        {canShareTextFile() && <button type="button" className="btn" onClick={() => run(true)}>Envoyer vers Drive, mail…</button>}
      </div>
      {message && <p role="status" className="ok">{message}</p>}
      {error && <p role="alert" className="error">{error}</p>}
    </>
  );
}
