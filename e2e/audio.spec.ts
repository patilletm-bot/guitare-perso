import { expect, test, type Page } from '@playwright/test';

/** WAV mono de `sec` secondes à 440 Hz. */
function wav(sec: number, rate = 22050): Buffer {
  const n = sec * rate;
  const b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28);
  b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(8000 * Math.sin((2 * Math.PI * 440 * i) / rate)), 44 + i * 2);
  return b;
}

/** Garde une référence aux lecteurs créés par la page, pour lire leur état réel. */
const SPY = () => {
  const w = window as unknown as { __audio: HTMLAudioElement[]; Audio: typeof Audio };
  w.__audio = [];
  const Real = w.Audio;
  w.Audio = function (src?: string) { const a = new Real(src); w.__audio.push(a); return a; } as unknown as typeof Audio;
};
const player = (page: Page) => page.evaluate(() => {
  const a = (window as unknown as { __audio: HTMLAudioElement[] }).__audio.at(-1)!;
  return { time: a.currentTime, rate: a.playbackRate, pitch: a.preservesPitch, paused: a.paused };
});
const addFile = (page: Page, name: string, buffer: Buffer) =>
  page.getByText('Ajouter un fichier audio').locator('input[type=file]').setInputFiles({ name, mimeType: 'audio/wav', buffer });

test('fichier audio : ajout, ralenti, boucle, réglages gardés, suppression', async ({ page }) => {
  await page.addInitScript(SPY);
  await page.goto('/#/morceaux/precharge-zombie');
  await addFile(page, 'mon-morceau.wav', wav(8));
  await page.getByRole('link', { name: 'Écouter' }).click();
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'Plus lent' }).click();
  await expect(page.getByLabel('Vitesse', { exact: true })).toHaveText('75 %');

  const slider = page.getByRole('slider', { name: 'Position dans le morceau' });
  await slider.fill('2');
  await page.getByRole('button', { name: 'Début ici' }).click();
  await slider.fill('3');
  await page.getByRole('button', { name: 'Fin ici' }).click();
  await expect(page.getByText('Boucle de 0:02,0 à 0:03,0.')).toBeVisible();

  await page.getByRole('button', { name: 'Début de la boucle' }).click();
  await page.getByRole('button', { name: 'Écouter' }).click();
  const seen: number[] = [];
  for (let i = 0; i < 30; i++) { seen.push((await player(page)).time); await page.waitForTimeout(100); }
  expect(await player(page)).toMatchObject({ rate: 0.75, pitch: true, paused: false });
  expect(Math.max(...seen)).toBeLessThan(3.1);
  expect(Math.min(...seen)).toBeGreaterThan(1.9);
  expect(seen.some((t, i) => i > 0 && t < seen[i - 1]! - 0.5)).toBe(true);

  // Quitter la page coupe le son.
  await page.getByRole('link', { name: 'Zombie' }).click();
  await expect(page.getByRole('heading', { name: 'Jouer sur le vrai morceau' })).toBeVisible();
  expect((await player(page)).paused).toBe(true);

  await page.reload();
  await page.getByRole('link', { name: 'Écouter' }).click();
  await expect(page.getByText('Boucle de 0:02,0 à 0:03,0.')).toBeVisible();
  await page.getByRole('button', { name: 'Écouter' }).click();
  await expect.poll(async () => (await player(page)).time).toBeGreaterThan(0.2);
  expect((await player(page)).rate).toBe(0.75);

  await page.getByRole('link', { name: 'Zombie' }).click();
  await page.getByRole('button', { name: 'Supprimer l’audio mon-morceau.wav' }).click();
  await page.getByRole('button', { name: 'Confirmer la suppression de l’audio' }).click();
  await expect(page.getByRole('link', { name: 'Écouter' })).toHaveCount(0);
});

test('fichier audio illisible : refusé sans rien enregistrer', async ({ page }) => {
  await page.goto('/#/morceaux/precharge-zombie');
  await addFile(page, 'faux.mp3', Buffer.from('pas du son'));
  await expect(page.getByRole('alert')).toContainText('ne sait pas lire ce fichier');
  await expect(page.getByRole('link', { name: 'Écouter' })).toHaveCount(0);
});
