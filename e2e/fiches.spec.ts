import { expect, test } from '@playwright/test';

test('fiche : schémas des accords adaptés au drop C et guide pas à pas', async ({ page }) => {
  await page.goto('/#/morceaux/precharge-toxicity');
  const chords = page.getByRole('list', { name: 'Accords du morceau' });
  await expect(chords.getByRole('listitem')).toHaveCount(4);
  await expect(chords.getByText('Un doigt à plat case 8, cordes 6, 5 et 4. Ne joue pas les trois cordes aiguës.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Comment l’apprendre' })).toBeVisible();
  await expect(page.getByText(/Accordage : Drop C/).first()).toBeVisible();
  await expect(page.getByText('Travailler les changements difficiles')).toBeVisible();
});

test('fiche en accordage standard : lien vers la fiche d’accord et variante plus facile', async ({ page }) => {
  await page.goto('/#/morceaux/precharge-creep');
  const chords = page.getByRole('list', { name: 'Accords du morceau' });
  await expect(chords.getByText('Plus facile : B7')).toBeVisible();
  await chords.getByRole('link').filter({ hasText: 'Cm' }).click();
  await expect(page).toHaveURL(/#\/outils\/accords\/Cm$/);
});

test('partage depuis le navigateur : l’import s’ouvre avec le texte, le titre et l’artiste', async ({ page }) => {
  const text = 'e|-----0-----|\nB|---1---1---|\nhttps://www.partoch.com/exemple';
  await page.goto(`/?title=${encodeURIComponent('Tablature Mon riff - Moi | Partoch')}&text=${encodeURIComponent(text)}`);
  await expect(page.getByRole('heading', { name: 'Importer une tablature' })).toBeVisible();
  await expect(page.getByLabel('Titre')).toHaveValue('Mon riff');
  await expect(page.getByLabel('Artiste')).toHaveValue('Moi');
  await expect(page.getByLabel('Texte de la tablature (copier-coller)')).toHaveValue('e|-----0-----|\nB|---1---1---|');
  await page.getByRole('button', { name: 'Enregistrer le morceau' }).click();
  await expect(page.getByRole('heading', { name: 'Mon riff' })).toBeVisible();
});

test('import : ouvrir un fichier texte local', async ({ page }) => {
  await page.goto('/#/morceaux/importer');
  await page.getByText('Ouvrir un fichier texte').locator('input[type=file]').setInputFiles({ name: 'riff.txt', mimeType: 'text/plain', buffer: Buffer.from('[Riff]\nE5 G5 A5') });
  await expect(page.getByLabel('Texte de la tablature (copier-coller)')).toHaveValue('[Riff]\nE5 G5 A5');
});

test('partage de paroles avec accords : ajouté comme version du morceau existant, sans doublon', async ({ page }) => {
  const text = 'Em        C\nUne ligne de test inventée\nG         D\nUne autre ligne de test';
  await page.goto(`/?title=${encodeURIComponent('Zombie - The Cranberries')}&text=${encodeURIComponent(text)}`);
  await expect(page.getByLabel('Enregistrer dans')).toHaveValue('precharge-zombie');
  await page.getByRole('button', { name: 'Enregistrer la version' }).click();
  await expect(page).toHaveURL(/#\/morceaux\/precharge-zombie$/);
  await expect(page.getByText('Fiche de travail', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Pratiquer' }).click();
  await expect(page.getByText('Une ligne de test inventée')).toBeVisible();
  await page.goto('/#/morceaux');
  await expect(page.getByRole('heading', { name: /Mes morceaux \(99\)/ })).toBeVisible();
});
