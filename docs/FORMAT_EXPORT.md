# Format d'export JSON

L'export (Réglages › Sauvegarde › Exporter mes données) produit un fichier `guitare-perso-AAAA-MM-JJ.json`, lisible dans n'importe quel éditeur de texte. Il contient **toutes** tes données, sauf les fichiers audio. Le contenu pédagogique livré avec l'appli (leçons, exercices, accords) n'y figure pas : il est dans le code, et tes données y font référence par identifiant.

La source de vérité du format est `src/data/schemas.ts` (validation) et `src/data/types.ts` (types commentés).

## Enveloppe

```json
{
  "format": "guitare-perso",
  "schemaVersion": 5,
  "exportedAt": "2026-12-21T18:30:00.000Z",
  "app": "Guitare perso 0.1.0",
  "tables": { "settings": [], "songs": [], "songVersions": [], "playlists": [], "sessions": [],
              "exerciseProgress": [], "lessonProgress": [], "chordProgress": [], "checks": [], "scoreFiles": [], "meta": [] }
}
```

- Toutes les dates sont des chaînes ISO 8601 (UTC).
- Chaque table est un tableau d'objets ; l'ordre n'a pas d'importance.
- Les champs inconnus sont **refusés**, pas ignorés : aucune donnée n'est perdue en silence.

Seule exception : les fichiers audio importés (MP3…), trop lourds, restent sur le téléphone et ne sont pas dans l'export.

## Tables (schéma 5)

| Table | Clé | Contenu |
| --- | --- | --- |
| `settings` | `id` = `"settings"` (0 ou 1 ligne) | `textScale` (1, 1.15, 1.3), `weeklyGoalMinutes`, `weeklyGoalSessions`, `leftHanded`, `preferredTuning` (`standard`, `drop-d`, `demi-ton-bas`, `drop-c`), `calibration` (`{ at, inputLevelDb, noiseFloorDb }` ou `null`), `lastSongId`, `lastExerciseId`, `lastExportAt` |
| `songs` | `id` | `title`, `artist`, `key`, `capo` (0-12), `tuning`, `originalTempo`, `workTempo`, `difficulty` (1-5), `status` (`a-apprendre`, `en-cours`, `maitrise`), `progress` (0-100), `notes`, `nextStep`, `favorite`, `tags[]`, `chords[]`, `origin` (`precharge`, `importe`, `saisi`), `practice` (`transpose` -11 à 11, `simplify`, `scrollSpeed` en px/s), `lastPracticedAt` (ou `null`), `createdAt`, `updatedAt` |
| `songVersions` | `id` | `songId`, `label`, `source`, `importedAt`, `rawText` (texte collé, intact), `sections[]` (`name`, `lines[]` de type `chords`, `lyrics`, `tab`, `text`, `empty`), `cleanupLog[]` (chaque transformation du nettoyage, annulable), `personalCorrections`, `reliability` (1-5 ou `null`), `active` |
| `playlists` | `id` | `name`, `kind` (`playlist`, `setlist`), `songIds[]` ordonnés, `createdAt` |
| `sessions` | `id` | `startedAt`, `endedAt`, `durationSec`, `kind` (`seance-du-jour`, `routine`, `libre`), `routineId`, `focus`, `steps[]` (`kind`, `refId`, `label`, `plannedSec`, `doneSec`, `tempo`, `done`), `feeling` (1-5 ou `null`), `notes`, `nextGoal` |
| `exerciseProgress` | `exerciseId` | `practiceCount`, `lastPracticedAt`, `bestCleanTempo`, `tempoHistory[]` (`at`, `bpm`, `clean`), `box` (répétition espacée), `nextReviewAt` |
| `lessonProgress` | `lessonId` | `viewedAt`, `testPassedAt`, `notes` |
| `chordProgress` | `chordId` | `favorite`, `mastered`, `lastCheckedAt` |
| `checks` | `id` | Contrôles au micro : `at`, `kind` (`accord`, `note`), `target`, `perString[]` (`string` 1-6, `result` : `juste`, `fausse`, `etouffee`, `manquante`, `incertaine`, `cents`, `confidence` 0-1), `causeId` |
| `scoreFiles` | `id` | Partitions Guitar Pro ou MusicXML importées : `songId`, `name` (nom du fichier), `format` (`gp3`, `gp4`, `gp5`, `gpx`, `gp`, `musicxml`), `sizeBytes`, `dataBase64` (le fichier tel quel, en base64), `importedAt`, `trackIndex` (piste choisie) |
| `meta` | `key` | Informations techniques, par exemple `createdAt` de la base |

## Import

1. Le fichier est lu et entièrement validé **avant** toute écriture. En cas d'erreur, rien n'est modifié et les premières erreurs sont affichées avec leur chemin (par exemple `tables › songs › 0 › capo`).
2. Un fichier d'un schéma plus ancien est migré automatiquement ; un fichier d'un schéma plus récent que l'appli est refusé.
3. L'appli affiche ce que contient le fichier et demande confirmation.
4. Toutes les tables sont remplacées en une seule transaction : soit tout est restauré, soit rien ne change. Les fichiers audio déjà sur le téléphone sont gardés si leur morceau est dans le fichier.

## Historique des versions

| Schéma | Changement | Migration d'un fichier plus ancien |
| --- | --- | --- |
| 1 | Version initiale | — |
| 2 | Préférences de pratique par morceau (`songs[].practice`) | Ajoute `practice: { transpose: 0, simplify: false, scrollSpeed: 20 }` |
| 3 | Étalonnage du micro sans latence (`settings[].calibration` = `{ at, inputLevelDb, noiseFloorDb }`) | Retire `calibration.latencyMs` |
| 4 | Partitions Guitar Pro et MusicXML (`scoreFiles`) | Ajoute `scoreFiles: []` |
| 5 | Date de dernière pratique d'un morceau (`songs[].lastPracticedAt`) | Reprend la dernière séance où le morceau a été joué, sinon `null` |

## Évolution du schéma

Toute évolution ajoute une version dans `SCHEMA_HISTORY` (`src/data/db.ts`), une migration Dexie pour la base, une migration dans `EXPORT_MIGRATIONS` (`src/data/exportImport.ts`) pour les anciens fichiers, et met à jour ce document.
