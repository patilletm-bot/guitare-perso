import { useState } from 'react';

/** Suppression en deux appuis, pour ne rien perdre d'un doigt qui glisse. */
export function DeleteButton({ label, onDelete }: { label: string; onDelete: () => unknown }) {
  const [confirm, setConfirm] = useState(false);
  if (!confirm) return <button type="button" className="btn small danger" aria-label={`Supprimer ${label}`} onClick={() => setConfirm(true)}>Supprimer</button>;
  return (
    <>
      <button type="button" className="btn small danger" aria-label={`Confirmer la suppression de ${label}`} onClick={() => void onDelete()}>Confirmer</button>
      <button type="button" className="btn small" onClick={() => setConfirm(false)}>Annuler</button>
    </>
  );
}
