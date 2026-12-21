import type { SongSection } from '../../data/types';
import { rewriteChordLine } from './chordLine';

interface Props {
  sections: SongSection[];
  transpose?: number;
  simplify?: boolean;
  /** Index global de ligne → attributs supplémentaires (boucle A-B, sélection). */
  lineProps?: (index: number) => React.HTMLAttributes<HTMLDivElement> & { 'data-mark'?: string };
}

/** Rendu monospace d'un morceau : accords en couleur au-dessus des paroles, tablatures intactes. */
export function SongLines({ sections, transpose = 0, simplify = false, lineProps }: Props) {
  let index = 0;
  return (
    <div className="song-lines">
      {sections.map((s, si) => (
        <section key={si} className="song-section">
          {s.name && <h3 className="song-section-name">[{s.name}]</h3>}
          {s.lines.map((l, li) => {
            const i = index++;
            const extra = lineProps?.(i) ?? {};
            if (l.kind === 'empty') return <div key={li} {...extra} className="song-line empty" data-line={i}>&nbsp;</div>;
            const text = l.kind === 'chords' ? rewriteChordLine(l.text, { transpose, simplify }).text : l.text;
            return (
              <div key={li} {...extra} className={`song-line ${l.kind}`} data-line={i}>
                {text}
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}

export function simplificationsIn(sections: SongSection[], transpose: number): string[] {
  const out = new Set<string>();
  for (const s of sections) for (const l of s.lines) {
    if (l.kind === 'chords') rewriteChordLine(l.text, { transpose, simplify: true }).simplified.forEach((x) => out.add(x));
  }
  return [...out];
}
