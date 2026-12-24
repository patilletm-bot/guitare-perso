import type { CSSProperties, ReactNode } from 'react';
import { hashText, TONES } from './tones';

const INK = 'var(--motif-1, var(--tone-ink))';
const FG = 'var(--motif-2, var(--tone-2))';
const SWAPPED = { '--motif-1': 'var(--tone-2)', '--motif-2': 'var(--tone-ink)' } as CSSProperties;

/** Motifs abstraits tirés de la guitare électrique : pas de vraie pochette, donc rien à télécharger. */
const MOTIFS: ReactNode[] = [
  // Haut-parleur
  <><circle cx="70" cy="66" r="52" fill={INK} /><circle cx="70" cy="66" r="36" fill={FG} /><circle cx="70" cy="66" r="15" fill={INK} /></>,
  // Médiator
  <><path d="M50 92C40 92 10 46 10 28 10 12 28 8 50 8s40 4 40 20c0 18-30 64-40 64z" fill={INK} transform="rotate(18 50 50)" /><circle cx="54" cy="38" r="12" fill={FG} /></>,
  // Cordes
  <><path d="M-10 70L70-10M6 86L86 6M22 102L102 22" stroke={INK} strokeWidth="9" /><circle cx="72" cy="72" r="19" fill={FG} /></>,
  // Micros
  <g transform="rotate(-20 50 50)"><rect x="8" y="12" width="84" height="30" rx="15" fill={INK} /><rect x="8" y="56" width="84" height="30" rx="15" fill={FG} /><path d="M20 27h60" stroke={FG} strokeWidth="7" strokeLinecap="round" strokeDasharray="0 12" /><path d="M20 71h60" stroke={INK} strokeWidth="7" strokeLinecap="round" strokeDasharray="0 12" /></g>,
  // Éclair
  <><circle cx="50" cy="50" r="40" fill={FG} /><path d="M60 4L22 56h24l-8 42 42-56H54z" fill={INK} /></>,
  // Ondes
  <><path d="M-5 100a55 55 0 0 1 110 0z" fill={INK} /><path d="M17 100a33 33 0 0 1 66 0z" fill={FG} /><path d="M36 100a14 14 0 0 1 28 0z" fill={INK} /><circle cx="76" cy="22" r="11" fill={INK} /></>,
  // Bouton de volume
  <><circle cx="50" cy="50" r="38" fill={INK} /><circle cx="50" cy="50" r="24" fill={FG} /><path d="M50 50L74 20" stroke="var(--tone)" strokeWidth="8" strokeLinecap="round" /></>,
];

/** Pochette générée : couleur selon l'artiste, motif selon le titre. */
export function Cover({ title, artist, className = '' }: { title: string; artist: string; className?: string }) {
  const a = hashText(artist || title);
  const tone = TONES[(a >>> 9) % TONES.length]!;
  const h = hashText(`${title}/${artist}`);
  const motif = h % MOTIFS.length;
  const turn = (Math.floor(h / 64) % 4) * 90;
  const swap = Math.floor(h / 1024) % 2 === 1;
  return (
    <svg className={`cover ${className}`} data-tone={tone} viewBox="0 0 100 100" aria-hidden="true">
      <rect width="100" height="100" fill="var(--tone)" />
      <g transform={`rotate(${turn} 50 50)`} style={swap ? SWAPPED : undefined}>{MOTIFS[motif]}</g>
    </svg>
  );
}
