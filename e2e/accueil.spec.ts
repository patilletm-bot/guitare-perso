import { expect, test } from '@playwright/test';

test('morceau maîtrisé : proposé à revoir après deux semaines, retiré une fois joué', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-01T18:00:00') });
  await page.goto('/#/morceaux/precharge-zombie');
  await page.getByRole('button', { name: 'Je sais le jouer' }).click();
  await expect(page.locator('.song-hero').getByText('Maîtrisé')).toBeVisible();
  await page.goto('/#/');
  await expect(page.getByRole('heading', { name: 'Cette semaine' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'À revoir' })).toHaveCount(0);

  await page.clock.setSystemTime(new Date('2026-12-23T18:00:00'));
  await page.reload();
  await expect(page.getByText('Pas joué depuis 3 semaines')).toBeVisible();
  await page.getByRole('link', { name: /Zombie.*Pas joué/ }).click();
  await expect(page.getByRole('heading', { name: 'Zombie' })).toBeVisible();
  await page.clock.runFor(61_000);
  await page.goto('/#/');
  await expect(page.getByRole('heading', { name: 'Cette semaine' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'À revoir' })).toHaveCount(0);
});

test('rappel de sauvegarde : après trois changements, reporté ou réglé depuis l’accueil', async ({ page }) => {
  const reminder = page.getByRole('heading', { name: 'Pense à sauvegarder' });
  await page.goto('/#/');
  await expect(page.getByRole('heading', { name: 'Cette semaine' })).toBeVisible();
  await expect(reminder).toHaveCount(0);
  for (const id of ['zombie', 'smoke-on-the-water', 'zombie']) {
    await page.goto(`/#/morceaux/precharge-${id}`);
    await page.getByRole('button', { name: 'Ajouter aux favoris' }).or(page.getByRole('button', { name: 'Retirer des favoris' })).click();
  }
  await page.goto('/#/morceaux');
  await page.locator('.song-row').nth(5).click();
  await page.getByRole('button', { name: 'Ajouter aux favoris' }).click();
  await page.goto('/#/');
  await expect(reminder).toBeVisible();
  await expect(page.getByText('Tu n’as encore jamais sauvegardé.')).toBeVisible();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Sauvegarder', exact: true }).click();
  expect((await download).suggestedFilename()).toMatch(/^guitare-perso-.*\.json$/);
  await expect(page.getByText('enregistré dans tes téléchargements')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Cette semaine' })).toBeVisible();
  await expect(reminder).toHaveCount(0);
});
