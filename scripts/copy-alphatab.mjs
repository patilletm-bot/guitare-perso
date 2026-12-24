// Copie la police musicale (Bravura, licence OFL) et la banque de sons (Sonivox) d'alphaTab
// dans public/alphatab/ : elles sont servies par l'appli et précachées, sans aucun appel réseau.
import { cpSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'node_modules/@coderline/alphatab/dist');
const out = join(root, 'public/alphatab');
mkdirSync(join(out, 'font'), { recursive: true });
mkdirSync(join(out, 'soundfont'), { recursive: true });
for (const f of ['Bravura.woff2', 'Bravura.woff', 'Bravura-OFL.txt']) cpSync(join(src, 'font', f), join(out, 'font', f));
for (const f of ['sonivox.sf3', 'LICENSE', 'README.md']) cpSync(join(src, 'soundfont', f), join(out, 'soundfont', f));
console.log('alphaTab : police et banque de sons copiées dans public/alphatab/');
