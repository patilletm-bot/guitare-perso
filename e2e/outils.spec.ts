import { expect, test } from '@playwright/test';

test('métronome : tap tempo, mesure 6/8', async ({ page }) => {
  await page.clock.install();
  await page.goto('/#/outils/metronome');
  // Horloge figée : seuls les 500 ms simulés séparent les appuis.
  await page.clock.pauseAt(Date.now() + 1000);
  const tap = page.getByRole('button', { name: 'Taper le tempo' });
  for (let i = 0; i < 5; i++) {
    await tap.click();
    await page.clock.runFor(500);
  }
  await expect(page.getByRole('status', { name: 'Tempo' })).toContainText('120');
  await page.getByRole('radio', { name: '6/8' }).click();
  await expect(page.getByText('divisé en trois croches')).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Triolets' })).toHaveCount(0);
  await page.getByRole('radio', { name: '4/4' }).click();
  await page.getByRole('radio', { name: 'Doubles croches' }).click();
  await page.getByRole('button', { name: 'Démarrer' }).click();
  await expect(page.getByRole('button', { name: 'Arrêter' })).toBeVisible();
  await page.getByRole('button', { name: 'Arrêter' }).click();
});

test('séance du jour de 15 minutes en 4 interactions, visible dans le suivi', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await page.getByRole('link', { name: 'Séance du jour de 15 minutes' }).click(); // 1
  await expect(page.getByText('Total prévu : 15 minutes')).toBeVisible();
  await expect(page.getByText(/Morceau ·/)).toBeVisible();
  await page.getByRole('button', { name: 'Commencer la séance' }).click(); // 2
  await expect(page.getByText('étape 1 sur 4')).toBeVisible();
  await page.clock.runFor(15 * 60_000);
  await page.getByRole('button', { name: 'Terminer maintenant' }).click(); // 3
  await page.getByRole('button', { name: 'Enregistrer la séance' }).click(); // 4
  await expect(page.getByRole('status')).toContainText('15:00 de pratique');
  await page.getByRole('link', { name: 'Voir le suivi' }).click();
  await expect(page.getByRole('heading', { name: 'Historique des séances' })).toBeVisible();
  await expect(page.locator('.history')).toContainText('Séance du jour · 15 minutes');
  await expect(page.getByText('min cette semaine')).toBeVisible();
  await expect(page.locator('.stat-tile').first()).toContainText('15');
  // Suppression avec confirmation.
  await page.getByRole('button', { name: /Supprimer la séance/ }).click();
  await page.getByRole('button', { name: 'Confirmer' }).click();
  await expect(page.getByText('Aucune séance enregistrée')).toBeVisible();
});

test('minuteur : séance libre enregistrée', async ({ page }) => {
  await page.clock.install();
  await page.goto('/#/outils/minuteur');
  await page.getByRole('radio', { name: '10 min' }).click();
  await page.getByRole('button', { name: 'Démarrer' }).click();
  await page.clock.runFor(10 * 60_000 + 2000);
  await expect(page.getByText('Durée atteinte')).toBeVisible();
  await page.getByLabel('Ce que tu as travaillé').fill('Impro en La mineur');
  await page.getByRole('button', { name: /^Enregistrer/ }).click();
  await expect(page.getByRole('status')).toContainText('Séance libre de 10:0');
  await page.goto('/#/suivi');
  await expect(page.locator('.history')).toContainText('Impro en La mineur');
  await expect(page.locator('.axis-list')).toContainText('Pratique libre');
});

test('vérification sans micro et auto-vérification de posture', async ({ page }) => {
  await page.goto('/#/outils/accords/Bm7/verifier');
  await page.getByRole('radio', { name: 'Sans micro' }).click();
  const diagnose = page.getByRole('button', { name: 'Voir le diagnostic' });
  await expect(diagnose).toBeDisabled();
  for (const n of [5, 3, 1]) await page.getByRole('radio', { name: `Corde ${n} : Sonne clair` }).click();
  await page.getByRole('radio', { name: 'Corde 4 : Étouffée ou frise' }).click();
  await page.getByRole('radio', { name: 'Corde 2 : Sonne clair' }).click();
  await diagnose.click();
  await expect(page.getByRole('region', { name: /Causes probables/ })).toContainText('Un doigt touche une corde à vide');
  await page.getByRole('link', { name: 'Auto-vérification main gauche' }).first().click();
  await page.getByRole('radio', { name: 'Non' }).nth(3).click();
  await expect(page.getByText('Descends-le derrière le manche')).toBeVisible();
});
