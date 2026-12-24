# Guitare perso

Application personnelle d'apprentissage de la guitare électrique : locale, hors ligne, sans compte, sans publicité, sans abonnement. Interface en français. Le cahier des charges complet est dans [`docs/CAHIER_DES_CHARGES.md`](docs/CAHIER_DES_CHARGES.md).

Adresse de l'appli : **https://patilletm-bot.github.io/guitare-perso/**

## Installer sur ton téléphone Android

1. Sur ton téléphone, ouvre **Chrome** et va sur https://patilletm-bot.github.io/guitare-perso/
2. Attends que la page soit chargée (une dizaine de secondes la première fois : l'appli se copie entièrement sur le téléphone).
3. Appuie sur le menu **⋮** en haut à droite, puis sur **Ajouter à l'écran d'accueil** et choisis **Installer** (selon la version de Chrome, le libellé peut être directement **Installer l'application**).
4. Confirme. L'icône « Guitare » (un médiator orange) apparaît sur ton écran d'accueil.
5. Ouvre l'appli depuis cette icône : elle s'affiche en plein écran, sans barre d'adresse.

### Vérifier le mode hors ligne

1. Ouvre l'appli une fois avec du réseau (c'est ce qui la copie sur le téléphone).
2. Ferme-la complètement, active le **mode avion**.
3. Rouvre-la depuis l'icône : tout doit fonctionner, y compris les Réglages et l'export.

### Protéger et sauvegarder tes données

- Tes données sont uniquement dans le téléphone. Dans **Réglages › Stockage**, appuie sur **Protéger mes données** si le bouton apparaît : Android ne les effacera plus pour libérer de la place.
- **Réglages › Sauvegarde › Exporter mes données** enregistre un fichier JSON dans tes Téléchargements. Garde-le en lieu sûr (Drive, ordinateur…) ; « Envoyer vers Drive, mail… » le fait directement. L'accueil rappelle de sauvegarder quand il y a du nouveau depuis 14 jours. Les fichiers audio n'y sont pas.
- Pour restaurer (nouveau téléphone, réinstallation) : **Importer une sauvegarde**, choisis le fichier, vérifie le résumé et confirme. Le format est décrit dans [`docs/FORMAT_EXPORT.md`](docs/FORMAT_EXPORT.md).
- Désinstaller l'appli ou effacer les données de Chrome pour ce site supprime tes données : exporte avant.

### Mises à jour

L'appli se met à jour toute seule : quand une nouvelle version est en ligne, elle est téléchargée en arrière-plan à la prochaine ouverture avec du réseau, puis utilisée à l'ouverture suivante. Tes données ne sont pas touchées.

## Ce que contient l'appli

- **Parcours** : 10 jalons du grand débutant en électrique, tous ouverts, avec leçons (objectif, pourquoi, pas à pas, schéma, vigilance, critère) et un test court pour valider chaque jalon.
- **Exercices** : 18 exercices avec tablature, tempos de départ et cible, métronome intégré et bilan « propre / pas encore » ; suggestion du jour par répétition espacée ; 3 routines guidées (7, 20 et 20 minutes) avec minuteur, enregistrées comme séances.
- **Morceaux** : bibliothèque personnelle (recherche, filtres, favoris, playlists et setlists), import de tablature par copier-coller avec nettoyage affiché ligne par ligne et annulable, plusieurs versions par morceau avec indicateur de confiance, export texte. Mode pratique : défilement automatique, boucle A-B, tempo progressif, décompte, transposition, simplification signalée par un astérisque, écran maintenu allumé. « What's Up » est préchargé (grille, rythme, doigtés, tempos ; sans paroles), ainsi que 98 fiches rock et metal abordables (System of a Down, Rammstein, Disturbed, Muse, Aerosmith, Imagine Dragons, Linkin Park, Green Day, Metallica, Deep Purple, ZZ Top, Nightwish, Scorpions, classiques du rock…), dont certaines en drop C ou un demi-ton plus bas. Chaque fiche donne grille, schémas des accords, guide « Comment l'apprendre », rythme, conseils et tempos, avec un indice de fiabilité (4 = recoupée avec un relevé public, 3 = simplifiée ou de mémoire, à vérifier à l'oreille).
- **Aujourd'hui** : séance du jour en un appui (7, 15 ou 25 minutes), composée de l'échauffement, des exercices à revoir en priorité et du morceau en cours ; durées ajustables avant de lancer.
- **Sur la grille** (depuis une fiche) : les accords défilent au tempo choisi avec le rythme de grattage animé (↓ ↑ en mesure, rock, punk, ballade, metal ou ternaire) et l'accord suivant annoncé, partie seule ou morceau entier, en boucle, avec le clic du métronome si tu veux.
- **Jouer sur le vrai morceau** : import d'un fichier audio dans une fiche, vitesse de 40 à 120 % sans changer la hauteur, passage à répéter. Le fichier reste sur le téléphone.
- **À revoir** : l'accueil propose les morceaux maîtrisés pas joués depuis 14 jours.
- **Partitions Guitar Pro** : import de fichiers Guitar Pro 3 à 8 ou MusicXML (depuis l'import ou une fiche), affichés en tablature avec un curseur qui suit les notes, vitesse 25 à 100 %, boucle, métronome et choix de la piste. Aucun son d'instrument : les pistes sont muettes, seul le clic du métronome se fait entendre. Rendu par [alphaTab](https://www.alphatab.net/) (MPL-2.0, police Bravura sous OFL ; sa banque de sons Sonivox ne sert qu'au clic du métronome et au minutage), embarqué dans l'appli. Les fichiers restent sur le téléphone.
- **Prêt à jouer** (depuis Morceaux ou Aujourd'hui) : tu coches les accords que tu sais faire, l'appli liste les morceaux jouables tout de suite, ceux à un accord près, et l'accord qui en débloque le plus.
- **Suivi** (depuis Aujourd'hui) : minutes des 7 derniers jours et des 8 dernières semaines face à l'objectif, jours joués dans la semaine, série de jours sans culpabilisation, répartition par axe de travail, meilleurs tempos propres, morceaux en cours, historique des séances avec suppression.
- **Outils** : accordeur chromatique au micro (standard, drop D, drop C, demi-ton plus bas ; corde auto ou choisie ; écart en cents et niveau de confiance, causes probables quand la lecture est incertaine) ; métronome (tap tempo, noires à doubles croches, triolets, 2/4, 3/4, 4/4, 6/8, accent) ; minuteur enregistrable en séance libre ; 54 accords avec schémas, variantes simplifiées signalées ; gammes sur le manche (5 gammes, 12 tonalités) ; transposeur avec suggestion de capodastre.
- **Vérifier mon jeu** (Outils) : étalonnage du micro (bruit de la pièce et niveau de la guitare) ; vérification d'accord corde par corde au micro (juste, fausse avec l'écart en cents, étouffée, non entendue, ou incertaine avec le niveau de confiance) ; causes probables classées avec correction et mini-exercice ; vérification d'une note seule ; même vérification à l'oreille sans micro ; auto-vérifications de posture ; historique des vérifications. Pas de détection polyphonique : l'appli écoute une corde à la fois, en retirant ce que les cordes précédentes font encore sonner.
- **Réglages** : mode gaucher, accordage, taille du texte, objectif hebdomadaire, sauvegarde.

## Confidentialité

- Aucun serveur applicatif, aucun compte, aucune mesure d'audience, aucune publicité.
- GitHub Pages ne sert qu'à télécharger l'appli. Ensuite, elle n'émet plus aucune requête réseau (vérifié par un test automatique).
- Le micro ne s'allume que sur appui explicite (« Activer le micro ») et se coupe en quittant la page ; le son est analysé en direct sur le téléphone, jamais enregistré ni envoyé.

## Développement

Prérequis : Node.js 22 ou plus récent.

```bash
npm install
npm run dev          # serveur de développement
npm test             # tests unitaires (Vitest)
npx playwright install chromium
npm run test:e2e     # tests de parcours (Playwright, build + preview)
npm run build        # build de production dans dist/
```

Si Chrome est déjà installé, `CHROME_PATH=/chemin/vers/chrome npm run test:e2e` évite le téléchargement du navigateur de Playwright.

Pour tester sur le téléphone pendant le développement, branche-le en USB avec le débogage activé, puis `adb reverse tcp:5173 tcp:5173` et ouvre `http://localhost:5173` dans Chrome (localhost est considéré comme sécurisé, le micro y fonctionne).

### Organisation du code

| Dossier | Rôle |
| --- | --- |
| `src/app` | Coquille : navigation en cinq sections, mise en page, réglages partagés |
| `src/features/*` | Un dossier par domaine : aujourdhui, parcours, exercices, morceaux, outils, suivi, reglages |
| `src/audio` | Web Audio : métronome sur l'horloge audio (seul son joué par l'appli), détection de hauteur YIN, micro |
| `src/data` | Base locale Dexie (schéma versionné), validation, export et import JSON |
| `src/platform` | Accès au navigateur (fichiers, stockage, écran allumé) : seule couche à adapter pour Capacitor |
| `e2e` | Tests Playwright des parcours critiques |
| `docs` | Cahier des charges, format d'export |

### Mise en ligne

Chaque push sur `main` lance les tests puis publie sur GitHub Pages (`.github/workflows/deploy.yml`). Dans les réglages du dépôt, **Settings › Pages › Source** doit valoir **GitHub Actions**.
