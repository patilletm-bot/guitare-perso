import { expect, test } from '@playwright/test';

test('jouer sur la grille : décompte, accord en cours, prochain accord, mesure surlignée', async ({ page }) => {
  await page.goto('/#/morceaux/precharge-zombie');
  await page.getByRole('link', { name: 'Sur la grille' }).click();
  await expect(page.getByRole('heading', { name: 'Jouer sur la grille' })).toBeVisible();
  await expect(page.getByLabel('Rythme', { exact: true })).toHaveValue('rock');
  await page.getByRole('button', { name: 'Tempo plus 5' }).click();
  await page.getByRole('button', { name: 'Tempo plus 5' }).click();
  await page.getByRole('button', { name: 'Tempo plus 5' }).click();
  await page.getByRole('button', { name: 'Tempo plus 5' }).click();
  await page.getByRole('button', { name: 'Tempo plus 5' }).click();
  await page.getByRole('button', { name: 'Tempo plus 5' }).click();
  await expect(page.getByLabel('Tempo', { exact: true })).toHaveText('100 BPM');
  await page.getByRole('button', { name: 'Démarrer' }).click();
  await expect(page.getByLabel('Décompte')).toBeVisible();
  await expect(page.getByLabel('Accord en cours')).toHaveText('Em', { timeout: 5000 });
  await expect(page.locator('.next-chord')).toHaveText('C');
  await expect(page.locator('.bar-grid li[aria-current="true"]')).toHaveText('Em');
  await expect(page.getByLabel('Accord en cours')).toHaveText('C', { timeout: 5000 });
  await page.getByRole('button', { name: 'Arrêter' }).click();
  await expect(page.getByRole('button', { name: 'Démarrer' })).toBeVisible();
});

test('grille : ballade en 6/8 proposée pour un morceau ternaire, choix d’une partie', async ({ page }) => {
  await page.goto('/#/morceaux/precharge-lonely-day/grille');
  await expect(page.getByLabel('Rythme', { exact: true })).toHaveValue('ternaire');
  await page.getByLabel('Partie').selectOption({ label: 'Refrain (8 mesures)' });
  await expect(page.locator('.grid-part h4')).toHaveText(['Refrain']);
});

test('rythme animé : la case de grattage avance en mesure et le changement d’accord est annoncé', async ({ page }) => {
  await page.goto('/#/morceaux/precharge-zombie/grille');
  const lane = page.getByRole('list', { name: 'Rythme de grattage' });
  await expect(lane.getByRole('listitem')).toHaveCount(8);
  await page.getByRole('button', { name: 'Démarrer' }).click();
  await expect(page.getByLabel('Accord en cours')).toHaveText('Em', { timeout: 5000 });
  await expect(lane.locator('li[aria-current="true"]')).toHaveCount(1);
  const seen = new Set<string>();
  for (let i = 0; i < 12; i++) {
    seen.add((await lane.locator('li[aria-current="true"] .strum-count').textContent()) ?? '');
    await page.waitForTimeout(120);
  }
  expect(seen.size).toBeGreaterThan(2);
  await expect(page.locator('.beats-left')).toHaveText(/^[1-4]$/);
  await page.getByRole('button', { name: 'Arrêter' }).click();
});
