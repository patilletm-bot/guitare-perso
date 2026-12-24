// Importé en premier par main.tsx : le partage doit être rangé et l'adresse réécrite
// avant que le routeur (créé à l'import de App) ne lise l'adresse de départ.
import { captureShare } from './features/morceaux/share';

captureShare(window.location, window.sessionStorage, window.history);
