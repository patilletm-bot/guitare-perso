/** Guitare électrique dessinée, décorative. Le manche sort du cadre en haut à droite. */
export function GuitarArt({ className = '' }: { className?: string }) {
  const strings = [0, 1, 2, 3, 4, 5].map((i) => 111 + i * 3.7);
  return (
    <svg className={`guitar-art ${className}`} viewBox="0 0 560 240" aria-hidden="true">
      {/* corps */}
      <path id="g-body" d="M34 128C26 74 62 34 112 36c34 2 46 20 74 20 26 0 40-26 72-34 20-5 30 8 20 22-10 13-20 24-20 40l0 72c2 14 14 20 26 28 14 10 8 26-10 26-30 0-46-22-76-20-30 2-46 28-86 28C64 218 38 176 34 128z" fill="var(--art-body)" />
      <path d="M34 128c4 48 30 90 78 90 40 0 56-26 86-28 30-2 46 20 76 20 18 0 24-16 10-26 6 10-2 16-14 14-26-4-42-24-72-22-32 2-50 28-86 26-42-2-68-34-78-74z" fill="var(--art-shade)" />
      {/* plaque */}
      <path d="M126 74c30-6 60 2 84-10 14-7 24-16 32-14 4 10-10 20-10 36v70c0 12 12 18 8 26-22-4-40-18-66-12-28 6-46 8-54-10-10-24-12-78 6-86z" fill="var(--art-plate)" />
      {/* manche */}
      <rect x="222" y="106" width="360" height="29" fill="var(--art-neck)" />
      <rect x="222" y="131" width="360" height="4" fill="var(--art-ink)" opacity=".35" />
      {[262, 300, 336, 370, 402, 432, 460, 486, 510, 533, 554].map((x) => <path key={x} d={`M${x} 106v29`} stroke="var(--art-plate)" strokeWidth="2" />)}
      {[318, 386, 446, 498].map((x) => <circle key={x} cx={x} cy="120.5" r="3.6" fill="var(--art-plate)" />)}
      {/* micros */}
      {[142, 172, 202].map((x) => <rect key={x} x={x} y="100" width="13" height="41" rx="6.5" fill="var(--art-ink)" />)}
      {/* chevalet */}
      <rect x="92" y="98" width="24" height="45" rx="5" fill="var(--art-metal)" />
      <path d="M104 142c10 18 26 30 48 34" stroke="var(--art-metal)" strokeWidth="5" strokeLinecap="round" fill="none" />
      {/* boutons */}
      {[[176, 160], [150, 188], [118, 200]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="10" fill="var(--art-ink)" /><circle cx={x} cy={y! - 1} r="7" fill="var(--art-metal)" /></g>)}
      {strings.map((y, i) => <path key={y} d={`M100 ${y}H580`} stroke="var(--art-metal)" strokeWidth={0.8 + i * 0.22} />)}
    </svg>
  );
}
