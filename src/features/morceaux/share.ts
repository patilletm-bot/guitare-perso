/**
 * Réception d'un texte partagé depuis une autre appli (Web Share Target, Android).
 * Le système ouvre l'appli avec ?title=…&text=…&url=… ; on garde le texte en mémoire de session
 * le temps d'ouvrir l'import. Rien ne quitte le téléphone.
 */
export interface SharedText {
  title: string;
  text: string;
  source: string;
}

export const SHARE_KEY = 'guitare:partage';

const URL_RE = /(https?:\/\/\S+)\s*$/;

export function readShare(search: string): SharedText | null {
  const p = new URLSearchParams(search);
  let text = (p.get('text') ?? '').replace(/\r\n/g, '\n');
  let source = (p.get('url') ?? '').trim();
  if (!text.trim() && !source) return null;
  // Chrome ajoute souvent l'adresse de la page à la fin du texte partagé.
  const m = URL_RE.exec(text);
  if (m) {
    if (!source) source = m[1]!;
    text = text.slice(0, m.index).trimEnd();
  }
  return { title: cleanTitle(p.get('title') ?? ''), text, source };
}

/** « Tablature One - Metallica | Partoch » → « One - Metallica ». */
export function cleanTitle(t: string): string {
  return t
    .split(/\s[|–]\s/)[0]!
    .replace(/^(tablature|tab|accords|chords)\s+/i, '')
    .trim();
}

/** Sépare « Titre - Artiste » quand c'est possible. */
export function splitTitle(t: string): { title: string; artist: string } {
  const parts = t.split(/\s+-\s+/);
  return parts.length === 2 ? { title: parts[0]!.trim(), artist: parts[1]!.trim() } : { title: t, artist: '' };
}

/** À appeler au démarrage : range le partage et ouvre l'import. Renvoie true si un partage a été reçu. */
export function captureShare(loc: Location, storage: Storage, history: History): boolean {
  const shared = readShare(loc.search);
  if (!shared) return false;
  storage.setItem(SHARE_KEY, JSON.stringify(shared));
  history.replaceState(null, '', `${loc.pathname}#/morceaux/importer?partage=1`);
  return true;
}

export function takeShare(storage: Storage): SharedText | null {
  const raw = storage.getItem(SHARE_KEY);
  if (!raw) return null;
  storage.removeItem(SHARE_KEY);
  try {
    return JSON.parse(raw) as SharedText;
  } catch {
    return null;
  }
}
