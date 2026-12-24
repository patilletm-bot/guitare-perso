import type { GuitareDb } from '../../data/db';
import { DEFAULT_PRACTICE } from '../../data/db';
import { newId } from '../../data/ids';
import type { Playlist, Song, SongSection, SongVersion } from '../../data/types';
import { WHATS_UP_ID, WHATS_UP_RAW, WHATS_UP_VERSION_ID, whatsUpSong } from '../../content/whatsUp';
import { getTuning } from '../../music/tunings';
import { parseTab, revertedKeys, sectionChords } from './tabParser';
import { rewriteChordLine } from './chordLine';
import type { CleanupChange } from '../../data/types';
import { ROCK_PACK, ROCK_PACK_SEED_KEY, packSongToSong, type PackSong } from '../../content/rockPack';
import { ROCK_PACK_2, ROCK_PACK_2_SEED_KEY } from '../../content/rockPack2';
import { ROCK_PACK_3, ROCK_PACK_3_SEED_KEY } from '../../content/rockPack3';

export const SEED_KEY = 'seed:whats-up';

/** Précharge « What's Up » une seule fois : s'il est supprimé ensuite, il ne revient pas. */
export async function ensureSeed(db: GuitareDb, now = new Date()): Promise<void> {
  await db.transaction('rw', db.meta, db.songs, db.songVersions, async () => {
    if (await db.meta.get(SEED_KEY)) return;
    const at = now.toISOString();
    const parsed = parseTab(WHATS_UP_RAW);
    await db.songs.put(whatsUpSong(at));
    await db.songVersions.put({
      id: WHATS_UP_VERSION_ID,
      songId: WHATS_UP_ID,
      label: 'Fiche de travail',
      source: 'Préchargé avec l’appli (grille et rythme, sans paroles)',
      importedAt: at,
      rawText: WHATS_UP_RAW,
      sections: parsed.sections,
      cleanupLog: parsed.changes,
      personalCorrections: '',
      reliability: 5,
      active: true,
    });
    await db.meta.put({ key: SEED_KEY, value: at });
  });
  await seedRockPack(db, now);
}

/**
 * Pack de morceaux rock : ajouté une seule fois, y compris dans une base déjà existante.
 * Un morceau supprimé par l'utilisateur ne revient pas (le pack est marqué comme posé).
 */
export const SONG_PACKS: readonly { key: string; songs: readonly PackSong[] }[] = [
  { key: ROCK_PACK_SEED_KEY, songs: ROCK_PACK },
  { key: ROCK_PACK_2_SEED_KEY, songs: ROCK_PACK_2 },
  { key: ROCK_PACK_3_SEED_KEY, songs: ROCK_PACK_3 },
];

export async function seedRockPack(db: GuitareDb, now = new Date()): Promise<void> {
  for (const pack of SONG_PACKS) await seedPack(db, pack.key, pack.songs, now);
}

async function seedPack(db: GuitareDb, key: string, songs: readonly PackSong[], now: Date): Promise<void> {
  await db.transaction('rw', db.meta, db.songs, db.songVersions, async () => {
    if (await db.meta.get(key)) return;
    const at = now.toISOString();
    for (const p of songs) {
      if (await db.songs.get(p.song.id)) continue;
      const parsed = parseTab(p.raw);
      await db.songs.put(packSongToSong(p, at));
      await db.songVersions.put({
        id: p.versionId,
        songId: p.song.id,
        label: 'Fiche de travail',
        source: 'Préchargé avec l’appli (grille, rythme et conseils, sans paroles)',
        importedAt: at,
        rawText: p.raw,
        sections: parsed.sections,
        cleanupLog: parsed.changes,
        personalCorrections: '',
        reliability: p.reliability,
        active: true,
      });
    }
    await db.meta.put({ key, value: at });
  });
}

export interface ImportDraft {
  rawText: string;
  reverted: Set<string>;
  title: string;
  artist: string;
  source: string;
  label: string;
  reliability: SongVersion['reliability'];
}

export function buildVersion(songId: string, draft: ImportDraft, now: Date, active: boolean): SongVersion {
  const parsed = parseTab(draft.rawText, { reverted: draft.reverted });
  return {
    id: newId(),
    songId,
    label: draft.label.trim() || 'Version importée',
    source: draft.source.trim(),
    importedAt: now.toISOString(),
    rawText: draft.rawText,
    sections: parsed.sections,
    cleanupLog: parsed.changes,
    personalCorrections: '',
    reliability: draft.reliability,
    active,
  };
}

/** Crée un morceau à partir d'un import. Les informations détectées (capo, accordage, tonalité) pré-remplissent la fiche. */
export async function createSongFromImport(db: GuitareDb, draft: ImportDraft, now = new Date()): Promise<string> {
  const parsed = parseTab(draft.rawText, { reverted: draft.reverted });
  const songId = newId();
  const at = now.toISOString();
  const song: Song = {
    id: songId,
    title: draft.title.trim() || 'Sans titre',
    artist: draft.artist.trim(),
    key: parsed.meta.key ?? parsed.chords[0] ?? null,
    capo: parsed.meta.capo ?? 0,
    tuning: parsed.meta.tuning ?? 'standard',
    originalTempo: null,
    workTempo: null,
    difficulty: 2,
    status: 'a-apprendre',
    progress: 0,
    notes: '',
    nextStep: '',
    favorite: false,
    tags: [],
    chords: parsed.chords,
    origin: 'importe',
    practice: { ...DEFAULT_PRACTICE },
    lastPracticedAt: null,
    createdAt: at,
    updatedAt: at,
  };
  await db.transaction('rw', db.songs, db.songVersions, async () => {
    await db.songs.add(song);
    await db.songVersions.add(buildVersion(songId, draft, now, true));
  });
  return songId;
}

/** Ajoute une nouvelle version à un morceau existant et la rend active. */
export async function addVersion(db: GuitareDb, songId: string, draft: ImportDraft, now = new Date()): Promise<string> {
  const version = buildVersion(songId, draft, now, true);
  await db.transaction('rw', db.songs, db.songVersions, async () => {
    await db.songVersions.where('songId').equals(songId).modify({ active: false });
    await db.songVersions.add(version);
    await refreshSongChords(db, songId, version.sections, now);
  });
  return version.id;
}

async function refreshSongChords(db: GuitareDb, songId: string, sections: SongSection[], now: Date) {
  await db.songs.update(songId, { chords: sectionChords(sections), updatedAt: now.toISOString() });
}

/** Corrige une version : nouveau texte et/ou transformations annulées. Le texte brut d'origine est remplacé par ta version corrigée. */
export async function updateVersion(
  db: GuitareDb,
  versionId: string,
  patch: { rawText: string; reverted: Set<string>; label: string; source: string; reliability: SongVersion['reliability']; personalCorrections: string },
  now = new Date(),
): Promise<void> {
  await db.transaction('rw', db.songs, db.songVersions, async () => {
    const v = await db.songVersions.get(versionId);
    if (!v) throw new Error('Version introuvable');
    const parsed = parseTab(patch.rawText, { reverted: patch.reverted });
    await db.songVersions.put({ ...v, ...patch, sections: parsed.sections, cleanupLog: parsed.changes });
    if (v.active) await refreshSongChords(db, v.songId, parsed.sections, now);
  });
}

export async function setActiveVersion(db: GuitareDb, songId: string, versionId: string, now = new Date()): Promise<void> {
  await db.transaction('rw', db.songs, db.songVersions, async () => {
    await db.songVersions.where('songId').equals(songId).modify((v: SongVersion) => {
      v.active = v.id === versionId;
    });
    const v = await db.songVersions.get(versionId);
    if (v) await refreshSongChords(db, songId, v.sections, now);
  });
}

export async function deleteVersion(db: GuitareDb, versionId: string): Promise<void> {
  await db.transaction('rw', db.songs, db.songVersions, async () => {
    const v = await db.songVersions.get(versionId);
    if (!v) return;
    await db.songVersions.delete(versionId);
    if (v.active) {
      const other = await db.songVersions.where('songId').equals(v.songId).first();
      if (other) await setActiveVersion(db, v.songId, other.id);
    }
  });
}

export async function updateSong(db: GuitareDb, songId: string, patch: Partial<Omit<Song, 'id' | 'createdAt'>>, now = new Date()): Promise<void> {
  await db.songs.update(songId, { ...patch, updatedAt: now.toISOString() });
}

export async function deleteSong(db: GuitareDb, songId: string): Promise<void> {
  await db.transaction('rw', [db.songs, db.songVersions, db.playlists, db.settings, db.scoreFiles, db.audioTracks, db.audioData], async () => {
    await db.songs.delete(songId);
    await db.songVersions.where('songId').equals(songId).delete();
    await db.scoreFiles.where('songId').equals(songId).delete();
    await db.audioData.bulkDelete(await db.audioTracks.where('songId').equals(songId).primaryKeys());
    await db.audioTracks.where('songId').equals(songId).delete();
    await db.playlists.toCollection().modify((p: Playlist) => {
      p.songIds = p.songIds.filter((id) => id !== songId);
    });
    const s = await db.settings.get('settings');
    if (s?.lastSongId === songId) await db.settings.put({ ...s, lastSongId: null });
  });
}

export async function createPlaylist(db: GuitareDb, name: string, kind: Playlist['kind'], now = new Date()): Promise<string> {
  const id = newId();
  await db.playlists.add({ id, name: name.trim() || 'Nouvelle liste', kind, songIds: [], createdAt: now.toISOString() });
  return id;
}

export async function toggleInPlaylist(db: GuitareDb, playlistId: string, songId: string): Promise<void> {
  await db.playlists.where('id').equals(playlistId).modify((p: Playlist) => {
    p.songIds = p.songIds.includes(songId) ? p.songIds.filter((id) => id !== songId) : [...p.songIds, songId];
  });
}

export async function movePlaylistItem(db: GuitareDb, playlistId: string, index: number, delta: -1 | 1): Promise<void> {
  await db.playlists.where('id').equals(playlistId).modify((p: Playlist) => {
    const j = index + delta;
    if (j < 0 || j >= p.songIds.length) return;
    const ids = [...p.songIds];
    [ids[index], ids[j]] = [ids[j]!, ids[index]!];
    p.songIds = ids;
  });
}

/** Texte propre et imprimable d'un morceau, avec transposition et simplifications signalées. */
export function songToText(song: Song, version: SongVersion, opts = { transpose: 0, simplify: false }): string {
  const head = [
    `${song.title}${song.artist ? ` — ${song.artist}` : ''}`,
    [
      song.key ? `Tonalité : ${song.key}` : '',
      song.capo ? `Capodastre : case ${song.capo}` : '',
      `Accordage : ${getTuning(song.tuning).label}`,
      opts.transpose ? `Transposé de ${opts.transpose > 0 ? '+' : ''}${opts.transpose} demi-tons` : '',
    ].filter(Boolean).join(' · '),
  ];
  const simplified = new Set<string>();
  const body = version.sections.map((s) => {
    const lines = s.lines.map((l) => {
      if (l.kind === 'empty') return '';
      if (l.kind !== 'chords') return l.text;
      const r = rewriteChordLine(l.text, opts);
      r.simplified.forEach((x) => simplified.add(x));
      return r.text;
    });
    return [s.name ? `[${s.name}]` : '', ...lines].filter((x, i) => i > 0 || x).join('\n');
  });
  const legend = simplified.size ? [`* Accords simplifiés : ${[...simplified].join(', ')}`] : [];
  return [...head, '', ...legend, ...(legend.length ? [''] : []), body.join('\n\n'), '', `Source : ${version.source || 'non précisée'}`].join('\n');
}

export function reliabilityText(v: SongVersion): string {
  return v.reliability === null ? 'non évaluée' : `${'★'.repeat(v.reliability)}${'☆'.repeat(5 - v.reliability)}`;
}

export function versionSignals(v: SongVersion): { corrections: number; ambiguous: number; removed: number } {
  const active = (c: CleanupChange) => !c.reverted;
  return {
    corrections: v.cleanupLog.filter((c) => c.reverted).length + (v.personalCorrections.trim() ? 1 : 0),
    ambiguous: v.cleanupLog.filter((c) => c.action === 'ambigu-paroles' && active(c)).length,
    removed: v.cleanupLog.filter((c) => (c.action === 'parasite-supprime' || c.action === 'metadonnee') && active(c)).length,
  };
}

export { revertedKeys };
