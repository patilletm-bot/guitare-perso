import { expect, test } from '@playwright/test';

test('routine express de 7 minutes de bout en bout, enregistrée dans la semaine', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await page.getByRole('link', { name: 'Express 7 minutes' }).click();
  await page.getByRole('button', { name: 'Commencer la routine' }).click();
  const minutes = [1, 2, 2, 2];
  for (const [i, m] of minutes.entries()) {
    await expect(page.getByText(`étape ${i + 1} sur 4`)).toBeVisible();
    await page.clock.runFor(m * 60_000 + 1000);
    await expect(page.getByRole('timer')).toContainText('Temps écoulé');
    await page.getByRole('button', { name: /^Fait, / }).click();
  }
  await expect(page.getByRole('heading', { name: 'Bravo, routine terminée' })).toBeVisible();
  await page.getByRole('radio', { name: 'Bien' }).click();
  await page.getByLabel('Objectif pour la prochaine fois').fill('Bm7 plus rapide');
  await page.getByRole('button', { name: 'Enregistrer la séance' }).click();
  await expect(page.getByRole('status')).toContainText('de pratique ajoutées');
  await page.getByRole('link', { name: 'Voir ma semaine' }).click();
  await expect(page.getByText('7 / 90 min')).toBeVisible();
  await expect(page.getByText('1 / 5')).toBeVisible();
  // Le dernier exercice est proposé en reprise.
  await expect(page.getByRole('link', { name: /Reprendre :/ })).toBeVisible();
});

test('parcours : tout est ouvert, leçon vue, jalon validé par son test', async ({ page }) => {
  await page.goto('/#/parcours');
  await expect(page.getByRole('link', { name: /Tenue, ampli et accordage/ })).toContainText('Recommandé maintenant');
  await page.getByRole('link', { name: /Barré, arpèges/ }).click();
  await expect(page.getByRole('heading', { name: /Jalon 10/ })).toBeVisible();
  await page.getByRole('link', { name: 'Parcours' }).first().click();
  await page.getByRole('link', { name: /Premiers accords ouverts/ }).click();
  await page.getByRole('link', { name: /Em, Am et le Bm7/ }).click();
  await expect(page.getByRole('img', { name: /Si mineur septième/ })).toBeVisible();
  await page.getByRole('link', { name: 'Jalon 2' }).click();
  await expect(page.getByRole('link', { name: /Em, Am et le Bm7/ })).toContainText('Vue');
  const validate = page.getByRole('button', { name: 'Valider le jalon' });
  await expect(validate).toBeDisabled();
  for (const box of await page.getByRole('checkbox').all()) await box.check();
  await validate.click();
  await expect(page.getByText(/Validé le/)).toBeVisible();
  await page.goto('/#/parcours');
  await expect(page.getByRole('link', { name: /Premiers accords ouverts/ })).toContainText('Validé');
});

test('exercice : métronome et bilan de tempo propre', async ({ page }) => {
  await page.goto('/#/exercices');
  await page.getByRole('button', { name: 'Électrique' }).click();
  await expect(page.locator('ul.list').last().getByRole('link', { name: /Chromatique/ })).toHaveCount(0);
  await page.getByRole('link', { name: /Palm muting/ }).click();
  await expect(page.getByLabel('Tablature')).toContainText('P.M.');
  await expect(page.getByLabel('Tempo', { exact: true })).toContainText('70');
  await page.getByRole('button', { name: 'Tempo plus 5' }).click();
  await page.getByRole('button', { name: 'Lancer le métronome' }).click();
  await expect(page.getByRole('button', { name: 'Arrêter le métronome' })).toBeVisible();
  await page.getByRole('button', { name: 'Arrêter le métronome' }).click();
  await page.getByRole('button', { name: 'Oui, propre' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Enregistré' })).toContainText('propre à 75 BPM');
  await expect(page.getByText(/meilleur tempo propre 75 BPM/)).toBeVisible();
});

test('accords : schéma, simplification, écoute, favori et mode gaucher', async ({ page }) => {
  await page.goto('/#/morceaux');
  await page.getByRole('link', { name: /Accords/ }).click();
  await page.getByLabel('Rechercher').fill('Bm');
  await page.getByRole('link', { name: /Si mineur \(barré\)/ }).first().click();
  await expect(page.getByRole('img', { name: /Si mineur \(barré\)/ })).toBeVisible();
  await expect(page.getByText('Version simplifiée')).toBeVisible();
  await page.getByRole('button', { name: '▶ Écouter gratté' }).click();
  await page.getByRole('button', { name: '☆ Ajouter aux favoris' }).click();
  await expect(page.getByRole('button', { name: '★ Favori' })).toBeVisible();
  await page.getByRole('link', { name: /Bm7/ }).click();
  await expect(page.getByRole('heading', { name: /Bm7/ })).toBeVisible();

  await page.goto('/#/outils/accords');
  await page.getByRole('button', { name: '★ Favoris' }).click();
  await expect(page.locator('.chord-grid li')).toHaveCount(1);

  await page.goto('/#/reglages');
  await page.getByLabel(/Mode gaucher/).click();
  await expect(page.getByLabel(/Mode gaucher/)).toBeChecked();
  await page.goto('/#/outils/accords/Bm');
  await expect(page.getByText('Schéma en mode gaucher')).toBeVisible();
});

test('gammes et transposeur', async ({ page }) => {
  await page.goto('/#/outils/gammes');
  await expect(page.getByText('Pentatonique mineure de A')).toBeVisible();
  await page.getByLabel('Tonalité').selectOption({ label: 'E (Mi)' });
  await expect(page.getByText(/Pentatonique mineure de E : E \(1\) · G \(♭3\) · A \(4\) · B \(5\) · D \(♭7\)/)).toBeVisible();
  await page.getByRole('radio', { name: 'Degrés' }).click();
  await page.getByRole('button', { name: '▶ Écouter la gamme' }).click();

  await page.goto('/#/outils/transposeur');
  await page.getByRole('button', { name: 'Un demi-ton plus haut' }).click();
  await page.getByRole('button', { name: 'Un demi-ton plus haut' }).click();
  await expect(page.getByTestId('transpose-result')).toHaveText('B  C#m  E  B');
  await expect(page.getByText(/Capo case 4 : joue les formes G Am C/)).toBeVisible();
  await expect(page.getByText(/C#m → C#m7/)).toBeVisible();
});
