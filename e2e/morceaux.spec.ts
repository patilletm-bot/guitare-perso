import { expect, test } from '@playwright/test';
import { UG_STYLE } from '../src/features/morceaux/fixtures/samples';

test('« What’s Up » en mode pratique : simplification, transposition, boucle, tempo progressif, défilement', async ({ page }) => {
  await page.clock.install();
  await page.goto('/#/morceaux');
  await page.getByRole('link', { name: /What's Up/ }).click();
  await expect(page.locator('.next-step')).toContainText('80 BPM');
  await page.getByRole('link', { name: 'Pratiquer' }).click();

  const chordLine = page.locator('.song-line.chords').first();
  await expect(chordLine).toHaveText('| A      | Bm7*   | D      | A      |');
  await expect(page.getByText(/\* Simplification : Bm7 ← Bm/)).toBeVisible();
  await page.getByText('Réglages de pratique').click();
  await page.getByRole('button', { name: 'Transposer d’un demi-ton plus haut' }).click();
  await page.getByRole('button', { name: 'Transposer d’un demi-ton plus haut' }).click();
  await expect(chordLine).toHaveText('| B7*    | C#m7*  | E      | B7*    |');
  await expect(page.getByText(/Ou capo case 2 avec les formes A Bm7 D|Ou capo case/)).toBeVisible();
  await page.getByLabel(/Accords simplifiés/).click();
  await expect(chordLine).toHaveText('| B      | C#m    | E      | B      |');
  await page.getByRole('button', { name: 'Transposer d’un demi-ton plus bas' }).click();
  await page.getByRole('button', { name: 'Transposer d’un demi-ton plus bas' }).click();
  await page.getByLabel(/Accords simplifiés/).click();
  await expect(chordLine).toHaveText('| A      | Bm7*   | D      | A      |');

  // Boucle A-B sur la grille.
  await page.getByRole('button', { name: 'Choisir une boucle' }).click();
  await page.locator('.song-line[data-line="0"]').click();
  await page.locator('.song-line[data-line="1"]').click();
  await expect(page.getByText('Boucle des lignes 1 à 2.')).toBeVisible();
  await expect(page.locator('.song-line[data-mark="A"]')).toHaveCount(1);

  // Tempo progressif puis défilement après le décompte.
  await page.getByLabel(/Tempo progressif/).check();
  await page.getByRole('button', { name: 'Défilement', exact: true }).click();
  await page.clock.runFor(3500);
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
  await page.clock.runFor(20_000);
  await expect(page.locator('.practice-status')).toContainText(/tour \d+/);
  const status = await page.locator('.practice-status').textContent();
  expect(Number(status!.match(/(\d+) BPM/)![1])).toBeGreaterThan(72);
  await page.getByRole('button', { name: 'Pause' }).click();

  // Les préférences sont mémorisées pour le morceau.
  await page.reload();
  await expect(page.locator('.song-line.chords').first()).toHaveText('| A      | Bm7*   | D      | A      |');
});

test('import d’une tablature : nettoyage visible, annulable, puis correction et export texte', async ({ page }) => {
  await page.goto('/#/morceaux');
  await page.getByRole('link', { name: 'Importer une tablature' }).click();
  await page.getByLabel('Titre').fill('Mon morceau test');
  await page.getByLabel('Artiste').fill('Un artiste');
  await page.getByLabel(/Texte de la tablature/).fill(UG_STYLE);
  await expect(page.getByText('Accords : G D Em C')).toBeVisible();
  await expect(page.getByText('Capodastre : case 2')).toBeVisible();
  const urlChange = page.locator('.change').filter({ hasText: 'https://www.example.com/tab/123' });
  await expect(urlChange).toContainText('Ligne parasite retirée');
  const preview = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Aperçu' }) });
  await expect(preview).not.toContainText('https://www.example.com');
  await urlChange.getByRole('button', { name: 'Garder cette ligne' }).click();
  await expect(preview).toContainText('https://www.example.com/tab/123');
  await page.getByRole('radio', { name: /^4 sur 5/ }).click();
  await page.getByRole('button', { name: 'Enregistrer le morceau' }).click();

  await expect(page.getByRole('heading', { name: 'Mon morceau test' })).toBeVisible();
  await expect(page.getByText('Fiabilité :')).toContainText('★★★★☆');
  await expect(page.getByText(/1 correction perso/)).toBeVisible();
  await expect(page.getByLabel('Capodastre (case)')).toHaveValue('2');

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exporter en texte' }).click();
  const file = await download;
  const text = await (await import('node:fs/promises')).readFile((await file.path())!, 'utf8');
  expect(text).toContain('Mon morceau test — Un artiste');
  expect(text).toContain('[Verse 1]');

  await page.getByRole('link', { name: 'Corriger' }).click();
  await page.getByLabel(/Mes corrections/).fill('Accord vérifié à l’oreille');
  await page.getByRole('button', { name: 'Enregistrer les corrections' }).click();
  await expect(page.getByText(/2 corrections perso/)).toBeVisible();

  await page.getByRole('link', { name: 'Pratiquer' }).click();
  await expect(page.locator('.song-line.tab').first()).toBeVisible();
});

test('recherche, filtres, favoris et playlists', async ({ page }) => {
  await page.goto('/#/morceaux');
  await page.getByLabel('Rechercher').fill('blondes');
  await expect(page.getByRole('link', { name: /What's Up/ })).toBeVisible();
  await page.getByLabel('Rechercher').fill('inexistant');
  await expect(page.getByText('Aucun morceau ne correspond')).toBeVisible();
  await page.getByRole('button', { name: 'Effacer les filtres' }).click();
  await page.getByRole('button', { name: 'Maîtrisé', exact: true }).click();
  await expect(page.getByRole('link', { name: /What's Up/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Tous', exact: true }).click();
  await page.getByRole('button', { name: 'Favoris' }).click();
  await expect(page.getByRole('link', { name: /What's Up/ })).toBeVisible();
  await page.getByRole('button', { name: 'Favoris' }).click();

  await page.getByLabel('Nom de la nouvelle liste').fill('Soirée');
  await page.getByRole('button', { name: 'Créer' }).click();
  await page.getByRole('link', { name: /Soirée/ }).click();
  await page.getByRole('button', { name: 'Ajouter' }).first().click();
  await expect(page.getByRole('heading', { name: 'Morceaux (1)' })).toBeVisible();
  await page.getByRole('radio', { name: /Setlist/ }).click();
  await page.goto('/#/morceaux');
  await expect(page.getByRole('link', { name: /Soirée/ })).toContainText('setlist · 1 morceau');
  await page.getByText('Plus de filtres').click();
  await page.getByLabel('Playlist ou setlist').selectOption({ label: 'Soirée' });
  await expect(page.getByRole('heading', { name: 'Soirée (1)' })).toBeVisible();
});

test('le dernier morceau travaillé est proposé sur Aujourd’hui', async ({ page }) => {
  await page.goto('/#/morceaux');
  await page.getByRole('link', { name: /What's Up/ }).click();
  await page.getByRole('link', { name: 'Pratiquer' }).click();
  await expect(page.locator('.song-line.chords').first()).toBeVisible();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: "Aujourd'hui" }).click();
  await page.getByRole('link', { name: "Reprendre le morceau : What's Up" }).click();
  await expect(page.getByRole('heading', { name: /What's Up/ })).toBeVisible();
});
