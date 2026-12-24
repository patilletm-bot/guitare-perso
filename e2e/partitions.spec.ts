import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const GP = readFileSync(join(process.cwd(), 'e2e/fixtures/exercice-original.gp'));

test('import Guitar Pro : nouveau morceau, tablature affichée, lecture avec curseur', async ({ page }) => {
  await page.goto('/#/morceaux/importer');
  await page.getByText('Choisir un fichier Guitar Pro').locator('input[type=file]').setInputFiles({ name: 'exercice-original.gp', mimeType: 'application/octet-stream', buffer: GP });
  await expect(page.getByRole('heading', { name: 'exercice-original.gp' })).toBeVisible({ timeout: 15000 });
  await expect(page.getByText(/Guitar Pro 7 ou 8 · Exercice original · Guitare perso/)).toBeVisible();
  await expect(page.locator('.score-host svg').first()).toBeVisible({ timeout: 15000 });
  const play = page.getByRole('button', { name: 'Écouter' });
  await expect(play).toBeEnabled({ timeout: 20000 });
  await play.click();
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible({ timeout: 5000 });
  await expect(page.locator('.at-cursor-beat')).toBeVisible();
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.getByRole('link', { name: 'Exercice original' }).click();
  await expect(page.getByRole('heading', { name: 'Partitions Guitar Pro' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ouvrir' })).toBeVisible();
});

test('Guitar Pro : un fichier qui n’en est pas un est refusé sans rien enregistrer', async ({ page }) => {
  await page.goto('/#/morceaux/precharge-zombie');
  await page.getByText('Ajouter un fichier Guitar Pro').locator('input[type=file]').setInputFiles({ name: 'faux.gp5', mimeType: 'application/octet-stream', buffer: Buffer.from('pas une partition') });
  await expect(page.getByRole('alert')).toContainText('Format non reconnu');
});
