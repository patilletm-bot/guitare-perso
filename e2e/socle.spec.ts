import { expect, test, type Page } from '@playwright/test';

async function chooseScale(page: Page, label: string) {
  await page.getByRole('radio', { name: label }).click();
  await expect(page.getByRole('radio', { name: label })).toBeChecked();
}

const SECTIONS = ["Aujourd'hui", 'Parcours', 'Exercices', 'Morceaux', 'Outils'];

async function waitForServiceWorker(page: Page) {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  // Recharge jusqu'à ce que la page soit contrôlée par le service worker.
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
}

test('navigation entre les cinq sections et les réglages', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText("Aujourd'hui");
  const nav = page.getByRole('navigation', { name: 'Sections' });
  for (const label of SECTIONS) {
    await nav.getByRole('link', { name: label }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(label);
    await expect(nav.getByRole('link', { name: label })).toHaveClass(/active/);
  }
  await page.getByRole('link', { name: 'Réglages' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Réglages');
});

test('aucune requête vers un autre domaine', async ({ page, baseURL }) => {
  const external: string[] = [];
  page.on('request', (req) => {
    const url = req.url();
    if (!url.startsWith(baseURL!) && !url.startsWith('data:') && !url.startsWith('blob:')) external.push(url);
  });
  await page.goto('/');
  for (const label of SECTIONS) await page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: label }).click();
  await page.getByRole('link', { name: 'Réglages' }).click();
  await page.waitForLoadState('networkidle');
  expect(external).toEqual([]);
});

test('fonctionne entièrement hors ligne après la première visite', async ({ page, context }) => {
  await page.goto('/');
  await waitForServiceWorker(page);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText("Aujourd'hui");
  for (const label of SECTIONS) {
    await page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: label }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(label);
  }
  // Les données locales restent modifiables hors ligne.
  await page.getByRole('link', { name: 'Réglages' }).click();
  await page.getByRole('button', { name: 'Minutes par semaine : augmenter' }).click();
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name: "Aujourd'hui" }).click();
  await expect(page.getByText('0 / 100 min')).toBeVisible();
  // Une URL profonde se charge aussi hors ligne.
  await page.goto('/#/morceaux');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Morceaux');
});

test('manifeste installable en français', async ({ page }) => {
  await page.goto('/');
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  const manifest = await (await page.request.get(href!)).json();
  expect(manifest).toMatchObject({ lang: 'fr', display: 'standalone', short_name: 'Guitare' });
  expect(manifest.icons.map((i: { sizes: string }) => i.sizes)).toEqual(expect.arrayContaining(['192x192', '512x512']));
});

test('export puis import restaure les réglages', async ({ page }) => {
  await page.goto('/#/reglages');
  const minutes = page.getByLabel('Minutes par semaine', { exact: true });
  await minutes.fill('150');
  await chooseScale(page, 'Très grand');

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exporter mes données' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/^guitare-perso-\d{4}-\d{2}-\d{2}\.json$/);
  const path = await download.path();

  await minutes.fill('30');
  await chooseScale(page, 'Normal');
  await expect(minutes).toHaveValue('30');

  await page.getByTestId('import-file').setInputFiles(path);
  await expect(page.getByRole('alertdialog')).toContainText('Remplacer toutes tes données');
  await page.getByRole('button', { name: 'Remplacer mes données' }).click();
  await expect(page.getByRole('status')).toContainText('Import terminé');
  await expect(minutes).toHaveValue('150');
  await expect(page.getByRole('radio', { name: 'Très grand' })).toBeChecked();
});

test('un fichier invalide est refusé avec une explication', async ({ page }) => {
  await page.goto('/#/reglages');
  await page.getByTestId('import-file').setInputFiles({ name: 'faux.json', mimeType: 'application/json', buffer: Buffer.from('{"format":"autre"}') });
  await expect(page.getByRole('alert')).toContainText('pas une sauvegarde');
});

test('la taille du texte s’applique à toute l’appli', async ({ page }) => {
  await page.goto('/#/reglages');
  const size = () => page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
  const before = await size();
  await chooseScale(page, 'Très grand');
  await expect.poll(size).toBeCloseTo(before * 1.3, 0);
});
