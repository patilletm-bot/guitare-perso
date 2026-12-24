import { useState } from 'react';

interface Props {
  id: string;
  value: number | null;
  min: number;
  max: number;
  step?: number;
  /** Autorise un champ vide (valeur null). */
  nullable?: boolean;
  onChange: (v: number | null) => void;
}

/**
 * Champ numérique borné qui laisse taper librement : une saisie en cours (« 1 » avant « 120 »)
 * n'est ni corrigée ni enregistrée tant qu'elle sort des bornes. Elle est ramenée dans les bornes en quittant le champ.
 */
export function NumberInput({ id, value, min, max, step, nullable = false, onChange }: Props) {
  const [text, setText] = useState<string | null>(null);

  function type(raw: string) {
    setText(raw);
    if (raw === '') {
      if (nullable) onChange(null);
      return;
    }
    const n = Math.round(Number(raw));
    if (Number.isFinite(n) && n >= min && n <= max) onChange(n);
  }

  function leave() {
    if (text) {
      const n = Math.round(Number(text));
      if (Number.isFinite(n) && (n < min || n > max)) onChange(Math.max(min, Math.min(max, n)));
    }
    setText(null);
  }

  return (
    <input id={id} type="number" inputMode="numeric" min={min} max={max} step={step} value={text ?? value ?? ''}
      onChange={(e) => type(e.target.value)} onBlur={leave} />
  );
}
