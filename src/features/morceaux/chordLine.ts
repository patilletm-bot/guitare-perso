import { isChord, simplifyChord, transposeChord } from '../../music/chords';

export interface ChordLineOptions {
  transpose: number;
  simplify: boolean;
}

/**
 * Transpose ou simplifie une ligne d'accords en gardant chaque accord au-dessus de sa syllabe :
 * un accord plus long mange les espaces qui le suivent, un plus court en ajoute.
 */
export function rewriteChordLine(line: string, opts: ChordLineOptions): { text: string; simplified: string[] } {
  const simplified: string[] = [];
  let out = '';
  let debt = 0;
  const re = /(\s+)|(:?\|+:?|[^\s|]+)/g;
  for (const m of line.matchAll(re)) {
    if (m[1]) {
      const take = Math.min(debt, m[1].length - 1);
      out += m[1].slice(take);
      debt -= take;
      continue;
    }
    const token = m[2]!;
    const core = token.replace(/^[(]+|[),*]+$/g, '');
    if (!isChord(core)) {
      out += token;
      continue;
    }
    let next = opts.transpose ? transposeChord(core, opts.transpose) : core;
    if (opts.simplify) {
      const s = simplifyChord(next);
      if (s) {
        simplified.push(`${s.to} ← ${s.from}`);
        next = `${s.to}*`;
      }
    }
    const replaced = token.replace(core, next);
    out += replaced;
    debt += replaced.length - token.length;
    if (debt < 0) {
      out += ' '.repeat(-debt);
      debt = 0;
    }
  }
  return { text: out, simplified };
}
