/** Propose le téléchargement d'un fichier texte, sans aucun appel réseau. */
export function downloadText(fileName: string, content: string, mime = 'application/json'): void {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Lit un fichier texte en UTF-8, ou en Windows-1252 pour les vieux fichiers dont les accents ne sont pas en UTF-8. */
export async function readFileAsText(file: File): Promise<string> {
  const bytes = await file.arrayBuffer();
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder('windows-1252').decode(bytes);
  }
}

/** Le partage de fichiers n'existe que sur certains navigateurs, et refuse le .json : on envoie du .txt. */
export function canShareTextFile(): boolean {
  if (typeof navigator.canShare !== 'function') return false;
  return navigator.canShare({ files: [new File([''], 'sauvegarde.txt', { type: 'text/plain' })] });
}

/** Ouvre le partage du téléphone. Renvoie false si l'utilisateur annule. */
export async function shareTextFile(fileName: string, content: string): Promise<boolean> {
  try {
    await navigator.share({ files: [new File([content], fileName, { type: 'text/plain' })], title: fileName });
    return true;
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') return false;
    throw e;
  }
}
