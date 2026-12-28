# Comment j’ai fabriqué cet appareil

Je voulais un portfolio que l’on ouvre au lieu de le lire. Chaque pièce de l’appareil contient une partie de ma vie, et la 3D est dessinée en direct pendant que vous regardez.

## La forme

L’appareil est modélisé dans Blender avec des scripts Python, vis et câbles compris. Il voyage dans un seul fichier compressé de 1,4 Mo, que le navigateur démonte pour les chapitres.

## Les surfaces

Le métal brossé, le grain du plastique, la fibre tissée et la poussière sont des formules, pas des photos. La puce graphique les calcule à partir de bruit en chaque point de l’écran : ils restent nets de près.

## La lumière

L’ombre des recoins et les reflets sont mesurés à l’avance et enregistrés dans de petites images. Les lampes, elles, sont calculées en direct : vous pouvez les éteindre.

## Le son

La pièce est mixée en direct à partir de courts enregistrements de vraies machines et suit la vitesse du défilement. Le haut-parleur joue 31 kicks différents. Rien ne sonne avant que vous n’appuyiez sur l’appareil.

## Les téléphones lents

Le site mesure sa propre vitesse et renonce aux détails avant de renoncer à la fluidité. Les téléphones faibles reçoivent des matières plus simples. Là où la 3D est impossible, une image fixe prend le relais, et le texte n’attend ni l’une ni l’autre.

## Le plus difficile

Les téléphones. Une image facile pour un ordinateur peut bloquer la puce d’un téléphone, et chaque marque a ses propres pannes. La plus grande partie du travail a consisté à la rendre fiable, sans surprise.

- **Outils** : three.js, WebGL, Blender, Python

- **Framework** : Aucun : de simples modules JavaScript

- **Chargé depuis d’autres serveurs** : Rien, tant que vous ne lancez pas un titre Spotify

- [Code sur GitHub](https://github.com/113xA/Portfolio)

## Autres projets

- [Bird Journal](https://113xa.net/bird-journal-fr) : J’ai créé ce carnet pour Birding with Nora, photographe d’oiseaux. Il marche sur Android et iOS. Une observation se note en trois touches, et le journal ne quitte jamais le téléphone, sauf si on l’exporte.
- [Assolement](https://113xa.net/assolement-fr) : Que semer pendant trois ans dans une ferme familiale de 80 hectares ? Un programme linéaire en décide et montre ce que coûte une rotation saine : 4,8 % de la marge.
- [Un Pac-Man qui joue seul](https://113xa.net/pacman-fr) : Un réseau de neurones apprend le jeu en regardant jouer un expert. Il ne peut pas foncer dans les murs ; tout le reste, il le déduit de 30 611 coups de l’expert.
- [EventChecker](https://113xa.net/eventchecker-fr) : Une extension Chrome qui coche les événements de Google Agenda et enregistre la coche dans l’événement lui-même. Elle est encore en développement.
- [Masque Axiom](https://113xa.net/axiom-mask-fr) : J’ai dessiné ce masque dans OpenSCAD pour jouer sous le nom d’Axiom. Les fentes vont du menton au front : les platines restent visibles quand je baisse les yeux.
- [autotag](https://113xa.net/autotag-fr) : Une application de bureau qui nettoie les noms de fichiers, les tags et les pochettes d’une bibliothèque de DJ. Chaque changement est vérifié avant d’être écrit.

Je cherche un stage en IA à l’étranger pour l’été 2028. [À propos de moi](https://113xa.net/about-fr)

[Alexandre Verrechia](https://113xa.net/fr) / [Projets de code](https://113xa.net/code-fr)

---
Page d’origine: https://113xa.net/this-device-fr
