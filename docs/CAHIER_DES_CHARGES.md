# Cahier des charges — Application personnelle d'apprentissage de la guitare électrique

Version 1.0 — 20 décembre 2026
Utilisateur unique : Mat, grand débutant en guitare électrique, Android.
Objectif : une application personnelle, locale, hors ligne, sans abonnement, qui combine le meilleur des grandes applications mobiles d'apprentissage de la guitare tout en éliminant leurs défauts récurrents.

## 1. Vision

Une application qui répond à trois questions, chaque jour, en moins de dix secondes :

1. Qu'est-ce que je travaille aujourd'hui, et pendant combien de temps ?
2. Comment je le joue correctement, lentement, puis au tempo ?
3. Est-ce que ça sonne juste, et sinon, pourquoi et comment corriger ?

L'application n'est ni un catalogue géant, ni un jeu vidéo, ni un abonnement. C'est un compagnon de pratique personnel : parcours structuré de grand débutant en guitare électrique, bibliothèque de morceaux personnelle, exercices techniques, outils de pratique et retour sonore diagnostique, le tout stocké localement sur le téléphone.

## 2. Analyse des trois applications de référence

Les trois applications retenues sont les plus connues et couvrent trois philosophies complémentaires : Yousician (retour sonore gamifié), Simply Guitar (parcours guidé très doux pour grands débutants) et Ultimate Guitar (bibliothèque massive d'accords et de tablatures).

### 2.1 Yousician

Points forts à conserver :

- Retour immédiat : le micro écoute la note jouée et dit tout de suite si elle est juste, au bon moment.
- Missions structurées par thèmes, progression par niveaux, morceaux de validation.
- Gamification efficace : séries de jours, objectifs quotidiens, sentiment de progression.
- Fonctionne avec une guitare acoustique ou électrique, sans câble.

Points faibles à éliminer :

- Le score n'est pas un diagnostic : l'application dit si la note est juste, rarement pourquoi elle ne l'est pas. Un accord étouffé par un doigt mal placé et un accord raté par manque de pression donnent le même échec, alors qu'ils demandent deux corrections opposées.
- Exercices et arrangements adaptés au format de jeu plutôt que morceaux entiers tels qu'ils sonnent sur le disque.
- Détection micro sensible au bruit ambiant et aux accords, avec des faux négatifs frustrants.
- Abonnement cher, prix peu visible avant installation, progression bloquée derrière le paywall, renouvellement automatique.
- Aucune correction de la posture, de la tension ou de la main droite.

### 2.2 Simply Guitar

Points forts à conserver :

- Prise en main exemplaire pour quelqu'un qui n'a jamais tenu une guitare : rien à paramétrer, le parcours démarre et dit quoi faire.
- Leçons vidéo avec de vrais professeurs : on voit la position exacte des doigts.
- Écoute du micro et correction note par note, en français, sur acoustique comme électrique.
- Format court et guidé qui favorise des séances fréquentes ; approche par les morceaux qui donne vite le sentiment d'être musicien.

Points faibles à éliminer :

- Plafond rapide : excellent pour les bases, beaucoup plus mince ensuite sur la technique, la théorie et le rythme avancé.
- Extraits plutôt que morceaux complets ; on apprend à reproduire, moins à comprendre pourquoi les accords s'enchaînent.
- Détection micro imparfaite : bruit de fond, guitare désaccordée ou haut-parleurs médiocres produisent de fausses erreurs.
- Tarifs opaques, essai gratuit seulement sur l'abonnement annuel, pas de version gratuite durable.
- Même angle mort que Yousician : aucune vision des mains, de la posture ou de la tension.

### 2.3 Ultimate Guitar

Points forts à conserver :

- Catalogue immense : accords et tablatures de presque n'importe quel morceau, en plusieurs versions.
- Tablatures officielles fiables, notation proche des logiciels professionnels.
- Outils de pratique réels : défilement automatique, transposition en un clic, simplification des accords complexes, boucle sur un passage, contrôle du tempo, backing tracks, accès hors ligne aux favoris.
- Mode gaucher, mode nuit, recherche par difficulté et accordage.

Points faibles à éliminer :

- Pas de parcours débutant unique : les leçons existent mais ne forment pas un chemin guidé ; c'est un outil de morceaux, pas un professeur.
- Aucune écoute du jeu dans l'offre de base : l'application ne sait pas si ce qui est joué est juste.
- Tablatures communautaires de qualité très variable, parfois fausses ou trop simplifiées, sans moyen simple de juger.
- Publicités agressives, pop-ups d'abonnement, fonctions de base verrouillées, annulation d'abonnement réputée difficile.
- Recherche mobile souvent critiquée ; application qui essaie de tout faire et devient confuse.

### 2.4 Défauts communs aux trois, à bannir par conception

- Abonnement, paywall, publicités, upsell, prix cachés, renouvellement automatique : interdits. L'application est personnelle et gratuite pour son utilisateur.
- Données prisonnières d'un compte et d'un serveur : interdites. Tout est local, exportable et importable.
- Score sans diagnostic : interdit. Tout retour négatif doit proposer des causes probables et une correction concrète.
- Extraits imposés à la place des morceaux entiers : interdits. L'utilisateur importe et travaille ses morceaux complets, à son rythme.
- Parcours verrouillé et linéaire qui empêche d'avancer ou de revenir en arrière : interdit. Tout est accessible, avec des recommandations, jamais des blocages.
- Culpabilisation par les séries de jours : interdite. La régularité est encouragée, jamais punie.
- Angle mort posture et technique électrique : à compenser par des consignes visuelles, des points de vigilance et des auto-contrôles guidés, en assumant honnêtement ce que le micro ne peut pas voir.

## 3. Principes de conception

1. Local d'abord : aucune donnée ne quitte le téléphone. Pas de compte, pas de serveur, pas d'analytics, pas de publicité.
2. Hors ligne complet : après installation, tout fonctionne sans réseau, y compris les outils et la bibliothèque.
3. Séance courte par défaut : le format de référence est 10 à 15 minutes, adapté à un emploi du temps chargé en semaine.
4. Diagnostiquer, pas seulement noter : chaque échec détecté débouche sur une cause probable et un geste correctif.
5. Morceaux entiers, bibliothèque personnelle : l'utilisateur est propriétaire de ses tablatures, de ses notes et de sa progression.
6. Guitare électrique d'abord : les exercices, les sons de référence et les consignes sont pensés pour l'électrique, pas adaptés après coup depuis l'acoustique.
7. Honnêteté technique : quand la détection est incertaine, l'application le dit, affiche son niveau de confiance et propose un contrôle manuel, au lieu de trancher faussement.
8. Zéro friction commerciale : aucun écran ne vend quoi que ce soit, jamais.

## 4. Utilisateur et contexte

- Grand débutant, guitare électrique, aucun parcours payant en cours.
- Pratique visée : environ 10 minutes les soirs de semaine, séances plus longues le week-end.
- Premier morceau en cours : « What's Up » de 4 Non Blondes, boucle A → Bm → D → A, rythme ↓ ↓↑ ↑↓↑, Bm simplifié en Bm7 au début.
- Langue de l'interface : français.
- Téléphone Android, usage à une main quand l'autre tient le manche, écran qui doit rester allumé pendant la pratique.

## 5. Périmètre fonctionnel

### 5.1 Accueil « Aujourd'hui »

- Séance du jour proposée en un tap : échauffement, exercice technique, morceau en cours, objectif mesurable.
- Durées proposées : 7, 15 ou 25 minutes, ajustables.
- Série de jours, minutes de la semaine face à un objectif hebdomadaire choisi par l'utilisateur, sans message culpabilisant en cas de jour manqué.
- Reprise immédiate du dernier morceau et du dernier exercice travaillés.

### 5.2 Parcours grand débutant guitare électrique

Parcours en jalons, entièrement accessible dès le départ, avec ordre recommandé et possibilité de valider un jalon par un test court plutôt que par le seul temps passé. Contenu minimal :

1. Tenue de l'instrument, posture, réglages de base de l'ampli en son clair, accordage.
2. Premiers accords ouverts, changements d'accords lents et propres.
3. Rythmiques de base, main droite détendue, coups vers le bas et motifs ↓ ↓↑ ↑↓↑.
4. Contrôle du bruit : étouffement des cordes parasites avec les deux mains, indispensable en électrique.
5. Power chords et palm muting.
6. Alternate picking, chromatique 1-2-3-4, araignée, sauts de cordes.
7. Hammer-on, pull-off, slides.
8. Pentatonique mineure, première position, phrasé simple.
9. Bends et vibrato, justesse contrôlée à l'accordeur.
10. Accord barré, dont le Bm complet, arpèges, lecture de tablature.

Chaque leçon comporte : objectif, consignes pas à pas, schéma de manche ou tablature, point de vigilance posture et tension, critère de réussite observable, exercice associé et morceau d'application quand c'est pertinent. Chaque notion explique le pourquoi, pas seulement le quoi : par exemple pourquoi A, Bm et D s'enchaînent bien.

### 5.3 Exercices d'échauffement et de technique

- Bibliothèque d'exercices filtrable : échauffement, main gauche, main droite, rythme, électrique spécifique, expressivité.
- Chaque exercice : consignes, tablature, durée, tempo de départ et tempo cible, point de vigilance, critère de réussite, métronome intégré.
- Routines guidées : express 7 minutes, technique électrique 20 minutes, manche et expressivité 20 minutes, cochées au fil de l'eau avec minuteur.
- Progression mémorisée par exercice : nombre de pratiques, dernière date, meilleur tempo propre.
- Suggestion quotidienne d'exercice fondée sur la répétition espacée et les points faibles récents.

### 5.4 Bibliothèque personnelle de morceaux

- Ajout d'un morceau : titre, artiste, accords, tablature texte importée par copier-coller, tempo, tonalité, capodastre, accordage, difficulté, statut d'apprentissage, avancement, notes, prochaine étape.
- Nettoyage automatique du texte importé : alignement des accords au-dessus des paroles, conservation des sections, suppression des éléments parasites, sans jamais altérer le contenu musical sans le signaler.
- Indicateur de confiance par version de tablature : source, date d'import, corrections personnelles, niveau de fiabilité estimé par l'utilisateur.
- Recherche et filtres : titre, artiste, difficulté, accords connus, statut, tempo, tonalité.
- Favoris, playlists et setlists.
- Transposition en un tap, avec recalcul des accords et suggestion de capodastre.
- Simplification d'accords : proposition de variantes débutant, par exemple Bm vers Bm7, clairement signalée comme simplification.
- Mode pratique du morceau : défilement automatique à vitesse réglable, boucle A-B sur une section, tempo progressif automatique, compte à rebours de départ, écran toujours allumé, gros caractères lisibles à distance.

### 5.5 Accords et manche

- Bibliothèque d'accords avec schémas de doigtés, variantes, écoute du son de référence, favoris et accords maîtrisés.
- Explorateur de gammes sur le manche, pentatonique en priorité.
- Transposeur d'accords avec position de capodastre.

### 5.6 Outils

- Métronome avec tap tempo, subdivisions, accent du premier temps, signatures rythmiques courantes.
- Accordeur chromatique au micro, avec accordages standard, drop D et demi-ton plus bas, affichage clair de l'écart en cents.
- Notes de référence pour s'accorder à l'oreille.
- Minuteur de séance.

### 5.7 Retour sonore diagnostique

C'est la fonction qui doit battre Yousician et Simply Guitar, par l'honnêteté et le diagnostic plutôt que par le score.

- Calibration au premier usage : niveau d'entrée, bruit de fond, latence, recommandation de son clair sans distorsion pour la détection.
- Détection de hauteur monophonique fiable pour les notes isolées, les gammes, les bends et le vibrato, avec affichage de la note, de l'écart en cents et du niveau de confiance.
- Contrôle d'accord corde par corde : l'utilisateur arpège lentement, l'application vérifie chaque corde et identifie précisément laquelle est étouffée, fausse ou manquante.
- Diagnostic guidé en cas d'échec : causes probables ordonnées, par exemple doigt qui touche la corde voisine, pression insuffisante, pouce mal placé, guitare désaccordée, bruit ambiant, et geste correctif associé, avec mini-exercice de correction.
- Auto-contrôle posture et tension : rappels visuels et questions simples après certains exercices, en assumant que le micro ne voit pas les mains.
- Aucun enregistrement conservé ni envoyé : l'audio est traité en direct, sur l'appareil, uniquement quand l'utilisateur active l'écoute. L'autorisation micro est demandée au moment de l'usage, avec une explication claire.
- Mode sans micro toujours disponible : validation manuelle, pour jouer au casque ou en environnement bruyant.

La détection polyphonique complète d'accords plaqués en rythme est hors périmètre initial : elle est la source principale de faux négatifs chez les concurrents. Elle ne sera envisagée que si elle peut afficher un niveau de confiance honnête.

### 5.8 Suivi de progression

- Historique des séances : date, durée, axe de travail, morceau, accords, tempo, ressenti, notes, objectif suivant.
- Statistiques : minutes par jour et par semaine, série de jours, axes les plus travaillés, tempos propres par exercice, morceaux en cours.
- Objectif hebdomadaire en minutes et en séances, choisi par l'utilisateur.
- Rappels locaux optionnels, désactivables, sans notification commerciale.

### 5.9 Données, export, sauvegarde

- Stockage local uniquement, base de données sur l'appareil.
- Export et import complets en JSON, lisible et documenté, pour sauvegarde et migration.
- Export d'un morceau en texte propre, imprimable.
- Aucune télémétrie. Aucun identifiant. Aucune publicité.

## 6. Expérience utilisateur

- Interface en français, sombre par défaut, lisible en pleine lumière comme le soir.
- Navigation simple en cinq sections : Aujourd'hui, Parcours, Exercices, Morceaux, Outils. Accords accessible depuis Morceaux et Outils.
- Grands boutons tactiles, utilisables d'une main, mode gaucher pour les schémas de manche.
- Écran maintenu allumé pendant la pratique, le métronome et le défilement.
- Aucun écran de bienvenue commercial, aucun questionnaire d'upsell, aucune pop-up. L'application s'ouvre directement sur la séance du jour.
- Accessibilité : tailles de texte réglables, contrastes suffisants, informations jamais transmises par la seule couleur.

## 7. Choix techniques recommandés

- Application web progressive installable sur Android, en TypeScript, React et Vite, pensée dès le départ pour un empaquetage ultérieur avec Capacitor si un APK natif devient utile.
- Stockage local : IndexedDB via Dexie, avec schéma versionné et migrations.
- Audio : Web Audio API pour le métronome, les sons de référence, l'accordeur et la détection de hauteur par autocorrélation ou algorithme YIN, traitée localement.
- Hors ligne : service worker, application entièrement fonctionnelle sans réseau après installation.
- Tests : tests unitaires sur la logique musicale (transposition, simplification, détection, statistiques), tests d'interface sur les parcours critiques.
- Aucun backend, aucun compte, aucune clé d'API, aucune dépendance à un service tiers pour les fonctions cœur.
- Code organisé par domaines : parcours, exercices, morceaux, accords, outils, audio, données. Documentation d'installation sur le téléphone dans le README.

## 8. Contenu initial à livrer avec l'application

- Le parcours grand débutant électrique complet, en jalons.
- Au moins 15 exercices d'échauffement et de technique électrique, dont mobilité, chromatique 1-2-3-4, araignée, contrôle du bruit, palm muting, power chords, alternate picking, hammer-on et pull-off, pentatonique, bends, vibrato, sauts de cordes, arpèges et barré.
- Les 3 routines guidées : 7, 20 et 20 minutes.
- Une bibliothèque d'au moins 25 accords avec schémas et variantes simplifiées.
- Un morceau d'exemple déjà rempli : « What's Up » de 4 Non Blondes, boucle A → Bm → D → A, doigtés, Bm7 simplifié, rythme ↓ ↓↑ ↑↓↑, tempo de travail 70 à 80 BPM, tempo original environ 134 BPM, prochaine étape mesurable.
- Aucune tablature protégée préinstallée au-delà de cet exemple de travail personnel ; la bibliothèque se remplit par les imports de l'utilisateur, pour son usage privé.

## 9. Phases de réalisation

Phase 1, socle utilisable chaque jour : accueil Aujourd'hui, parcours, exercices et routines, bibliothèque de morceaux avec import et mode pratique, accords, métronome, accordeur, suivi des séances, export et import JSON, installation sur le téléphone, hors ligne.

Phase 2, retour diagnostique : calibration, détection monophonique, contrôle d'accord corde par corde, diagnostics guidés, auto-contrôles posture.

Phase 3, confort : backing tracks importés localement avec boucle et ralentissement, rappels locaux, empaquetage Capacitor en APK si souhaité, import de fichiers de tablature supplémentaires.

Chaque phase doit laisser une application complète et utilisable, jamais un chantier inutilisable.

## 10. Critères d'acceptation

- L'application s'installe sur le téléphone Android de l'utilisateur et s'ouvre hors ligne, en mode avion, sans perte de fonction cœur.
- Une séance complète de 15 minutes peut être lancée, suivie et enregistrée en moins de cinq interactions de démarrage.
- « What's Up » est présent, jouable en mode pratique avec défilement, boucle et métronome, transposable et simplifiable.
- L'import d'une tablature texte copiée depuis le web produit un morceau lisible, corrigeable, sans perte silencieuse de contenu.
- L'accordeur identifie correctement les six cordes en accordage standard dans une pièce calme, en son clair.
- Le contrôle d'accord corde par corde identifie une corde volontairement étouffée et propose la correction correspondante.
- L'export JSON puis la réimportation sur une base vide restaurent morceaux, séances, progression et réglages à l'identique.
- Aucun appel réseau n'est nécessaire ni émis par les fonctions cœur ; aucune publicité, aucun abonnement, aucun compte.
- Les tests automatisés passent et la procédure d'installation est documentée.

## 11. Hors périmètre

- Catalogue commercial de tablatures, streaming, réseau social, classement entre utilisateurs.
- Cours vidéo hébergés, professeurs en ligne.
- Détection polyphonique complète en rythme, tant qu'elle ne peut pas être honnête sur sa confiance.
- Publication sur un store et distribution publique des tablatures importées, pour des raisons de droits.

## 12. Sources de l'analyse concurrentielle

Consultées le 20 décembre 2026 :

- Yousician, avis et limites du score sans diagnostic : https://guitarsocialclub.com/yousician-avis/ et https://enseigna.fr/yousician-avis-cours-de-musique/
- Simply Guitar, points forts, plafond et tarifs : https://parrainduweb.fr/bon-plan-simply-guitar et https://guitarsocialclub.com/simply-guitar-avis/
- Ultimate Guitar, catalogue, outils Pro et défauts : https://blog.accords-en-scene.fr/avis-ultimate-guitar-5-points-essentiels-avant-de-sabonner-a-lapplication-de-tablatures/ et https://hearsmart.org/review/ultimate-guitar
- Comparatif général des applications d'apprentissage : https://hearsmart.org/best/best-guitar-learning-apps
