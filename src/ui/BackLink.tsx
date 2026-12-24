import { useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { Icon } from './Icon';

export const BACK_SLOT_ID = 'retour';

/** Lien de retour, affiché dans la barre du haut à la place du titre de section. */
export function BackLink({ to, label }: { to: string; label: string }) {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => setSlot(document.getElementById(BACK_SLOT_ID)), []);
  const link = (
    <Link to={to} className="back-link">
      <Icon name="back" size={22} />
      <span>{label}</span>
    </Link>
  );
  return slot ? createPortal(link, slot) : null;
}
