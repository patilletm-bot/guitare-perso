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

/** Lit le partage sans l'effacer : il survit à un rechargement tant que le texte n'est pas enregistré (voir clearShare). */
export function peekShare(storage: Storage): SharedText | null {
  const raw = storage.getItem(SHARE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SharedText;
  } catch {
    return null;
  }
}

export function clearShare(storage: Storage): void {
  storage.removeItem(SHARE_KEY);
}

function norm(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

/** Morceau déjà présent dont le titre correspond (pour ajouter une version plutôt qu'un doublon). */
export function findExisting<T extends { id: string; title: string; artist: string }>(songs: readonly T[], title: string, artist = ''): T | undefined {
  const t = norm(title);
  if (t.length < 2) return undefined;
  const a = norm(artist);
  const same = songs.filter((s) => norm(s.title) === t);
  if (same.length) return same.find((s) => a && norm(s.artist).includes(a)) ?? same[0];
  // Titre partagé plus long (« Zombie The Cranberries ») : on cherche un titre connu qui y figure en entier.
  return songs
    .filter((s) => norm(s.title).length >= 4 && ` ${t} `.includes(` ${norm(s.title)} `))
    .sort((x, y) => norm(y.title).length - norm(x.title).length)[0];
}
