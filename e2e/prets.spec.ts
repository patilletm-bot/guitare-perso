import { expect, test } from '@playwright/test';

test('prêt à jouer : cocher ses accords fait apparaître les morceaux jouables et l’accord qui en débloque le plus', async ({ page }) => {
  await page.goto('/#/morceaux');
  await expect(page.getByText('Coche les accords que tu sais faire pour voir tes morceaux')).toBeVisible();
  await page.getByRole('link', { name: /Prêt à jouer/ }).click();
  await expect(page.getByRole('heading', { name: 'Prêt à jouer', level: 2 })).toBeVisible();
  await expect(page.getByText('Coche au moins un accord pour voir tes morceaux.')).toBeVisible();
  const chords = page.getByRole('group', { name: 'Accords maîtrisés' });
  for (const c of ['E5', 'A5', 'D5', 'G5']) await chords.getByRole('button', { name: c, exact: true }).click();
  await expect(chords.getByRole('button', { name: 'E5', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('heading', { name: 'Mes accords (4)' })).toBeVisible();
  const ready = page.getByRole('heading', { name: /Avec tes accords \(\d+\)/ });
  await expect(ready).toBeVisible();
  const n = Number((await ready.textContent())!.match(/\((\d+)\)/)![1]);
  expect(n).toBeGreaterThan(0);
  await expect(page.getByRole('heading', { name: 'Il te manque un accord' })).toBeVisible();
  await expect(page.getByText(/^Apprends \S+ : \d+ morceaux? de plus$/).first()).toBeVisible();
  // L'accueil reprend le décompte.
  await page.goto('/#/');
  await expect(page.getByText(new RegExp(`^${n} morceaux? avec tes accords, \\d+ à un accord près$`))).toBeVisible();
});
