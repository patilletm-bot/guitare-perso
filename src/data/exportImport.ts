import { z } from 'zod';
import { DEFAULT_PRACTICE, lastPracticeBySong, SCHEMA_VERSION, type GuitareDb } from './db';
import { EXPORT_FORMAT, exportFileSchema, type ExportFile } from './schemas';
import { DEVICE_ONLY_TABLES, TABLE_NAMES, type TableName } from './types';

export const APP_LABEL = 'Guitare perso 0.1.0';

/** Construit l'objet d'export complet (toutes les tables). */
export async function buildExport(db: GuitareDb, now = new Date()): Promise<ExportFile> {
  const tables = {} as Record<TableName, unknown[]>;
  await db.transaction('r', TABLE_NAMES.map((n) => db.table(n)), async () => {
    for (const name of TABLE_NAMES) {
      tables[name] = await db.table(name).toArray();
    }
  });
  return {
    format: EXPORT_FORMAT,
    schemaVersion: SCHEMA_VERSION as 5,
    exportedAt: now.toISOString(),
    app: APP_LABEL,
    tables: tables as ExportFile['tables'],
  };
}

export function serializeExport(file: ExportFile): string {
  return JSON.stringify(file, null, 2);
}

export function exportFileName(now = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `guitare-perso-${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}.json`;
}

export class ImportError extends Error {
  constructor(
    message: string,
    public readonly details: string[] = [],
  ) {
    super(message);
    this.name = 'ImportError';
  }
}

/** Migrations du format d'export : chaque entrée transforme un fichier de la version N vers N + 1. */
const EXPORT_MIGRATIONS: Record<number, (file: Record<string, unknown>) => Record<string, unknown>> = {
  1: (file) => {
    const tables = (file.tables ?? {}) as Record<string, unknown>;
    const songs = Array.isArray(tables.songs) ? tables.songs : [];
    return {
      ...file,
      schemaVersion: 2,
      tables: { ...tables, songs: songs.map((s: Record<string, unknown>) => ({ practice: { ...DEFAULT_PRACTICE }, ...s })) },
    };
  },
  2: (file) => {
    const tables = (file.tables ?? {}) as Record<string, unknown>;
    const settings = Array.isArray(tables.settings) ? tables.settings : [];
    return {
      ...file,
      schemaVersion: 3,
      tables: {
        ...tables,
        settings: settings.map((s: Record<string, unknown>) => {
          const cal = s.calibration as Record<string, unknown> | null | undefined;
          if (!cal || typeof cal !== 'object') return s;
          const { latencyMs: _dropped, ...rest } = cal;
          return { ...s, calibration: rest };
        }),
      },
    };
  },
  3: (file) => {
    const tables = (file.tables ?? {}) as Record<string, unknown>;
    return { ...file, schemaVersion: 4, tables: { ...tables, scoreFiles: Array.isArray(tables.scoreFiles) ? tables.scoreFiles : [] } };
  },
  4: (file) => {
    const tables = (file.tables ?? {}) as Record<string, unknown>;
    const songs = Array.isArray(tables.songs) ? tables.songs : [];
    const last = lastPracticeBySong(Array.isArray(tables.sessions) ? tables.sessions : []);
    return {
      ...file,
      schemaVersion: 5,
      tables: { ...tables, songs: songs.map((s: Record<string, unknown>) => ({ lastPracticedAt: last.get(s.id as string) ?? null, ...s })) },
    };
  },
};

export function migrateExport(raw: unknown): unknown {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return raw;
  let file = raw as Record<string, unknown>;
  let version = typeof file.schemaVersion === 'number' ? file.schemaVersion : NaN;
  if (version > SCHEMA_VERSION) {
    throw new ImportError(
      `Ce fichier vient d'une version plus récente de l'appli (schéma ${version}, celle-ci gère jusqu'au schéma ${SCHEMA_VERSION}). Mets l'appli à jour avant d'importer.`,
    );
  }
  while (version < SCHEMA_VERSION && EXPORT_MIGRATIONS[version]) {
    file = EXPORT_MIGRATIONS[version]!(file);
    version += 1;
  }
  return file;
}

function describeIssues(error: z.ZodError): string[] {
  return error.issues.slice(0, 10).map((issue) => {
    const path = issue.path.length ? issue.path.join(' › ') : 'racine';
    return `${path} : ${issue.message}`;
  });
}

/** Lit et valide un texte JSON d'export. Ne touche jamais à la base. */
export function parseExport(text: string): ExportFile {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new ImportError("Ce fichier n'est pas du JSON valide.");
  }
  if (typeof raw !== 'object' || raw === null || (raw as { format?: unknown }).format !== EXPORT_FORMAT) {
    throw new ImportError("Ce fichier n'est pas une sauvegarde de Guitare perso (champ « format » absent ou différent).");
  }
  const migrated = migrateExport(raw);
  const result = exportFileSchema.safeParse(migrated);
  if (!result.success) {
    throw new ImportError('Le fichier contient des données invalides. Rien n’a été modifié.', describeIssues(result.error));
  }
  return result.data;
}

export interface ImportSummary {
  counts: Record<TableName, number>;
}

/**
 * Remplace toute la base par le contenu du fichier, en une seule transaction (tout ou rien).
 * Les fichiers audio, absents de l'export, sont gardés tant que leur morceau existe encore.
 */
export async function restoreExport(db: GuitareDb, file: ExportFile): Promise<ImportSummary> {
  const counts = {} as Record<TableName, number>;
  await db.transaction('rw', [...TABLE_NAMES, ...DEVICE_ONLY_TABLES].map((n) => db.table(n)), async () => {
    for (const name of TABLE_NAMES) {
      const table = db.table(name);
      await table.clear();
      const rows = file.tables[name] as unknown[];
      if (rows.length) await table.bulkAdd(rows);
      counts[name] = rows.length;
    }
    const songIds = new Set(file.tables.songs.map((s) => s.id));
    const orphans = (await db.audioTracks.toArray()).filter((t) => !songIds.has(t.songId)).map((t) => t.id);
    await db.audioTracks.bulkDelete(orphans);
    await db.audioData.bulkDelete(orphans);
  });
  return { counts };
}

export async function importFromText(db: GuitareDb, text: string): Promise<ImportSummary> {
  return restoreExport(db, parseExport(text));
}
