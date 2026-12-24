import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const GP = readFileSync(join(process.cwd(), 'e2e/fixtures/exercice-original.gp'));

/** Mesure le niveau de sortie du lecteur de partition (ScriptProcessor) pour vérifier qu'il reste muet. */
const PEAK_PROBE = () => {
  const w = window as unknown as { __peak: number };
  w.__peak = 0;
  const desc = Object.getOwnPropertyDescriptor(ScriptProcessorNode.prototype, 'onaudioprocess')!;
  Object.defineProperty(ScriptProcessorNode.prototype, 'onaudioprocess', {
    configurable: true,
    get() { return desc.get!.call(this); },
    set(fn: (e: AudioProcessingEvent) => void) {
      desc.set!.call(this, (e: AudioProcessingEvent) => {
        fn(e);
        for (let c = 0; c < e.outputBuffer.numberOfChannels; c++) for (const v of e.outputBuffer.getChannelData(c)) w.__peak = Math.max(w.__peak, Math.abs(v));
      });
    },
  });
};

test('import Guitar Pro : nouveau morceau, tablature affichée, curseur qui défile sans son d’instrument', async ({ page }) => {
  await page.addInitScript(PEAK_PROBE);
  await page.goto('/#/morceaux/importer');
  await page.getByText('Choisir un fichier Guitar Pro').locator('input[type=file]').setInputFiles({ name: 'exercice-original.gp', mimeType: 'application/octet-stream', buffer: GP });
  await expect(page.getByRole('heading', { name: 'exercice-original.gp' })).toBeVisible({ timeout: 15000 });
  await expect(page.getByText(/Guitar Pro 7 ou 8 · Exercice original · Guitare perso/)).toBeVisible();
  await expect(page.locator('.score-host svg').first()).toBeVisible({ timeout: 15000 });
  const play = page.getByRole('button', { name: 'Faire défiler' });
  await expect(play).toBeEnabled({ timeout: 20000 });
  // Métronome et décompte coupés : la sortie doit rester silencieuse.
  await page.getByText('Métronome', { exact: true }).click();
  await page.getByText('Décompte avant de jouer').click();
  await play.click();
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible({ timeout: 5000 });
  await expect(page.locator('.at-cursor-beat')).toBeVisible();
  await page.waitForTimeout(2500);
  expect(await page.evaluate(() => (window as unknown as { __peak: number }).__peak)).toBeLessThan(0.001);
  await page.getByRole('button', { name: 'Pause' }).click();
  // Avec le métronome, on entend le clic.
  await page.getByText('Métronome', { exact: true }).click();
  await page.getByRole('button', { name: 'Faire défiler' }).click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { __peak: number }).__peak), { timeout: 8000 }).toBeGreaterThan(0.01);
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
