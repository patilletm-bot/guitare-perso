/** Lit le titre, l'artiste et le tempo d'une partition (chargé à la demande : alphaTab est volumineux). */
export async function readScoreMeta(bytes: Uint8Array): Promise<{ title: string; artist: string; tempo: number | null; tracks: number }> {
  const at = await import('@coderline/alphatab');
  const score = at.importer.ScoreLoader.loadScoreFromBytes(bytes, new at.Settings());
  return { title: score.title.trim(), artist: score.artist.trim(), tempo: score.tempo || null, tracks: score.tracks.length };
}
