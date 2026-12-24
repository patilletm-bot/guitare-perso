import { expect, test, type Page } from '@playwright/test';

const SMOKE = 'precharge-smoke-on-the-water';

async function open(page: Page, path: string) {
  await page.goto('/#/morceaux');
  await expect(page.locator('.song-row')).toHaveCount(99);
  await page.goto(`/#${path}`);
}

test('fiche : un tempo se tape normalement et l’enregistrement garde le favori', async ({ page }) => {
  await open(page, `/morceaux/${SMOKE}`);
  await page.getByRole('button', { name: 'Ajouter aux favoris' }).click();
  await expect(page.getByRole('button', { name: 'Retirer des favoris' })).toBeVisible();
  await page.getByText('Modifier la fiche').click();
  const tempo = page.getByLabel('Tempo de travail (BPM)');
  await tempo.fill('');
  await tempo.pressSequentially('120');
  await expect(tempo).toHaveValue('120');
  await page.getByRole('button', { name: 'Enregistrer la fiche' }).click();
  await expect(page.getByText('Fiche enregistrée.')).toBeVisible();
  await expect(page.locator('.facts')).toContainText('120');
  await expect(page.getByRole('button', { name: 'Retirer des favoris' })).toBeVisible();
  // Hors bornes : ramené dans les bornes en quittant le champ.
  await tempo.fill('999');
  await tempo.blur();
  await expect(tempo).toHaveValue('260');
});

test('réglages et listes : la frappe rapide ne perd aucun caractère', async ({ page }) => {
  await page.goto('/#/reglages');
  const minutes = page.getByLabel('Minutes par semaine', { exact: true });
  await minutes.fill('');
  await minutes.pressSequentially('150');
  await minutes.blur();
  await expect(minutes).toHaveValue('150');
  await page.goto('/#/morceaux');
  await page.getByLabel('Nom de la nouvelle liste').fill('Liste');
  await page.getByRole('button', { name: 'Créer' }).click();
  await page.locator('a[href*="/listes/"]').click();
  const name = page.getByLabel('Nom', { exact: true });
  await name.fill('');
  await name.pressSequentially('Mes favoris rock');
  await expect(name).toHaveValue('Mes favoris rock');
  await page.locator('.back-link').click();
  await expect(page.locator('a[href*="/listes/"]')).toContainText('Mes favoris rock');
});

test('élément supprimé ou adresse périmée : message clair au lieu d’un chargement sans fin', async ({ page }) => {
  await page.goto('/');
  for (const p of ['/morceaux/x', '/morceaux/x/pratique', '/morceaux/x/grille', '/morceaux/listes/x', `/morceaux/${SMOKE}/versions/x`, `/morceaux/${SMOKE}/partitions/x`]) {
    await page.goto(`/#${p}`);
    await expect(page.getByText('Cette page n’existe pas ou plus.'), p).toBeVisible();
  }
});

test('grille sans boucle : s’arrête toute seule à la fin', async ({ page }) => {
  await open(page, `/morceaux/${SMOKE}/grille`);
  for (let i = 0; i < 36; i++) await page.getByRole('button', { name: 'Tempo plus 5' }).click();
  await page.getByLabel('Partie').selectOption({ index: 2 });
  await page.getByText('Jouer en boucle').click();
  await page.getByRole('button', { name: 'Démarrer' }).click();
  await expect(page.getByText(/Mesure 4 sur 4/)).toBeVisible({ timeout: 10_000 });
  await expect(page.getByRole('button', { name: 'Démarrer' })).toBeVisible({ timeout: 5000 });
});

test('mode pratique : quitter pendant le décompte coupe les clics', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __clicks: number };
    w.__clicks = 0;
    const create = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function () { w.__clicks += 1; return create.call(this); };
  });
  await open(page, `/morceaux/${SMOKE}/pratique`);
  await page.getByRole('button', { name: 'Défilement', exact: true }).click();
  await expect(page.getByRole('timer')).toBeVisible();
  await page.goto('/#/outils');
  await expect(page.getByText('Vérifier mon jeu')).toBeVisible();
  const before = await page.evaluate(() => (window as unknown as { __clicks: number }).__clicks);
  await page.waitForTimeout(1800);
  expect(await page.evaluate(() => (window as unknown as { __clicks: number }).__clicks)).toBe(before);
});

const part = (id: string, step: string) => `<part id="${id}"><measure number="1"><attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>${`<note><pitch><step>${step}</step><octave>4</octave></pitch><duration>1</duration><type>quarter</type></note>`.repeat(4)}</measure></part>`;
const TWO_PARTS = `<?xml version="1.0" encoding="UTF-8"?><score-partwise version="3.1"><part-list><score-part id="P1"><part-name>Guitare 1</part-name></score-part><score-part id="P2"><part-name>Guitare 2</part-name></score-part></part-list>${part('P1', 'E')}${part('P2', 'G')}</score-partwise>`;

test('partition : changer de piste garde le lecteur et ses réglages, suppression en deux appuis', async ({ page }) => {
  await page.goto('/#/morceaux/importer');
  await page.getByText('Choisir un fichier Guitar Pro').locator('input[type=file]').setInputFiles({ name: 'duo.musicxml', mimeType: 'application/xml', buffer: Buffer.from(TWO_PARTS) });
  await expect(page.getByRole('button', { name: 'Faire défiler' })).toBeEnabled({ timeout: 20_000 });
  await page.getByLabel('Vitesse').selectOption('0.5');
  // Marque le rendu en place : un lecteur recréé (qui perdrait la vitesse et la boucle) viderait la zone.
  await page.locator('.score-host > *').first().evaluate((e) => e.setAttribute('data-repere', '1'));
  await page.getByLabel('Piste').selectOption({ label: 'Guitare 2' });
  await page.waitForTimeout(800);
  await expect(page.locator('[data-repere]')).toHaveCount(1);
  await expect(page.getByLabel('Vitesse')).toHaveValue('0.5');
  await page.reload();
  await expect(page.getByLabel('Piste')).toHaveValue('1', { timeout: 15_000 });
  await page.locator('.back-link').click();
  await page.getByRole('button', { name: 'Supprimer la partition duo.musicxml' }).click();
  await expect(page.getByRole('link', { name: 'Ouvrir' })).toBeVisible();
  await page.getByRole('button', { name: /Confirmer la suppression/ }).click();
  await expect(page.getByRole('link', { name: 'Ouvrir' })).toHaveCount(0);
});
