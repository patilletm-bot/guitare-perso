import { expect, test } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

/** Fichier WAV de corde de La (110 Hz, avec harmoniques), servi comme faux micro à Chrome. */
function writeGuitarWav(path: string, freq: number): void {
  const sr = 48000;
  const n = sr * 4;
  const data = Buffer.alloc(n * 2);
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const v = 0.5 * Math.sin(2 * Math.PI * freq * t) + 0.25 * Math.sin(2 * Math.PI * 2 * freq * t) + 0.12 * Math.sin(2 * Math.PI * 3 * freq * t);
    data.writeInt16LE(Math.round(v * 0.8 * 32767), i * 2);
  }
  const h = Buffer.alloc(44);
  h.write('RIFF', 0);
  h.writeUInt32LE(36 + data.length, 4);
  h.write('WAVEfmt ', 8);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(sr, 24);
  h.writeUInt32LE(sr * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write('data', 36);
  h.writeUInt32LE(data.length, 40);
  writeFileSync(path, Buffer.concat([h, data]));
}

const dir = join(tmpdir(), 'guitare-e2e');
mkdirSync(dir, { recursive: true });
// La un peu bas : 108,5 Hz ≈ −24 cents.
const wav = join(dir, 'corde-la-basse.wav');
writeGuitarWav(wav, 108.5);

test.use({
  launchOptions: {
    executablePath: process.env.CHROME_PATH || undefined,
    args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-audio-capture=${wav}`, '--autoplay-policy=no-user-gesture-required'],
  },
  permissions: ['microphone'],
});

test('micro éteint par défaut, puis lit la corde de La trop basse', async ({ page }) => {
  await page.goto('/#/outils');
  await page.getByRole('link', { name: /Accordeur/ }).click();
  await expect(page.getByRole('button', { name: 'Activer le micro' })).toBeVisible();
  await expect(page.getByText('rien n’est enregistré ni envoyé')).toBeVisible();
  await page.getByRole('button', { name: 'Activer le micro' }).click();
  const readout = page.locator('.tuner-readout');
  await expect(readout).toContainText('Trop bas', { timeout: 15_000 });
  await expect(readout).toContainText('corde 5');
  await expect(readout).toContainText(/−?-2\d cents/);
  await expect(readout).toContainText(/confiance \d+ %/);
  // Corde forcée sur le Ré : très loin, conseil de vérifier la corde jouée.
  await page.getByRole('radio', { name: /Corde 4/ }).click();
  await expect(readout).toContainText('vérifie que tu joues la bonne corde');
  await page.getByRole('button', { name: 'Couper le micro' }).click();
  await expect(readout).toHaveCount(0);
});
