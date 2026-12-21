import { expect, test } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { renderEvents } from '../src/features/diagnostic/testSignals';

/** Accord de La joué corde par corde, la 3e corde étouffée exprès, en WAV 16 bits pour le faux micro de Chrome. */
function writeWav(path: string, signal: Float32Array, sampleRate: number): void {
  const data = Buffer.alloc(signal.length * 2);
  signal.forEach((v, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v * 0.7)) * 32767), i * 2));
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + data.length, 4);
  h.write('WAVEfmt ', 8);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(sampleRate, 24);
  h.writeUInt32LE(sampleRate * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36);
  h.writeUInt32LE(data.length, 40);
  writeFileSync(path, Buffer.concat([h, data]));
}

const SR = 48000;
const A_CHORD = [45, 52, 57, 61, 64];
const dir = join(tmpdir(), 'guitare-e2e');
mkdirSync(dir, { recursive: true });
const wav = join(dir, 'la-majeur-corde3-etouffee.wav');
// 2,5 s de silence, l'arpège, puis les cordes coupées et 4 s de silence (le fichier tourne en boucle).
const signal = renderEvents(A_CHORD.map((midi, i) => ({ at: 2.5 + i * 1.0, midi, kind: i === 2 ? 'mute' : 'pluck' })), 13, SR, 0.002, 7);
const cut = Math.floor(8.5 * SR);
for (let i = cut; i < signal.length; i++) signal[i] = signal[i]! * Math.max(0, 1 - (i - cut) / (0.2 * SR)) + (Math.random() * 2 - 1) * 0.002;
writeWav(wav, signal, SR);

test.use({
  launchOptions: {
    executablePath: process.env.CHROME_PATH || undefined,
    args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-audio-capture=${wav}`],
  },
  permissions: ['microphone'],
});

test('accord de La : la corde étouffée exprès est identifiée, avec cause et mini-exercice', async ({ page }) => {
  await page.goto('/#/outils');
  await page.getByRole('link', { name: /Vérifier mon jeu/ }).click();
  await page.getByRole('link', { name: 'Vérifier La majeur' }).click();
  await expect(page.getByText('Ne joue pas la corde 6 (x).')).toBeVisible();
  await page.getByRole('button', { name: 'Commencer la vérification' }).click();
  await expect(page.getByText(/Joue la corde 5/)).toBeVisible({ timeout: 10_000 });
  const results = page.locator('.string-results li');
  await expect(results.nth(4)).not.toContainText('À jouer', { timeout: 20_000 });
  await expect(results.nth(0)).toContainText('Juste');
  await expect(results.nth(1)).toContainText('Juste');
  await expect(results.nth(2)).toContainText('Étouffée');
  await expect(results.nth(3)).toContainText('Juste');
  await expect(results.nth(4)).toContainText('Juste');
  await expect(page.getByText('4 cordes sur 5 justes.')).toBeVisible();
  const diag = page.getByRole('region', { name: /Causes probables/ });
  await expect(diag.locator('li').first()).toContainText('Case mal pressée');
  await expect(diag).toContainText('corde 3');
  await diag.getByText(/Mini-exercice/).first().click();
  await expect(diag).toContainText('Pression minimale');
  await expect(page.getByText('Vérification enregistrée.')).toBeVisible();
  // Le micro est coupé, la vérification apparaît dans l'historique.
  await expect(page.getByRole('button', { name: 'Refaire la vérification' })).toBeVisible();
  await page.goto('/#/outils/diagnostic');
  await expect(page.getByRole('region', { name: 'Vérifications récentes' })).toContainText('corde 3 étouffée');
});
