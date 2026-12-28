# Un Pac-Man qui joue seul

Un réseau de neurones apprend le jeu en regardant jouer un expert. Il ne peut pas foncer dans les murs ; tout le reste, il le déduit de 30 611 coups de l’expert.

## Ce qu’il voit

Le labyrinthe devient une image dont Pac-Man est toujours le centre, en sept couches : murs, pastilles, fantômes et direction de chaque fantôme. Deux dangers semblables le sont alors aussi pour le réseau, où qu’ils se présentent.

## Comment il apprend

Pour chaque position, il devine le coup de l’expert, et chaque erreur le corrige un peu. La moitié des positions sont vues dans un miroir, ce qui double les exemples gratuitement. Un tour les parcourt toutes une fois.

## Comment je le teste

67 des 450 labyrinthes sont mis de côté. Le réseau ne s’entraîne jamais dessus : il ne peut donc pas les connaître par cœur. Les parties montrées ici se jouent dans l’un d’eux.

## Ses limites

Il copie neuf coups sur dix et perd pourtant deux parties sur trois. Avec un fantôme, il gagne 17 parties sur 30 ; avec deux, 5 sur 37 seulement : une seule erreur suffit. Il copie l’expert sans savoir pourquoi un coup est bon. L’étape suivante serait de le laisser apprendre de ses propres parties.

- **Cadre** : Cours d’intelligence artificielle, Université de Liège

- **Outils** : Python, PyTorch

- **Méthode** : Apprentissage par imitation avec un réseau convolutif

- **Le jeu** : Projets Pac-Man de l’UC Berkeley, ai.berkeley.edu

## Autres projets

- [Bird Journal](https://113xa.net/bird-journal-fr) : J’ai créé ce carnet pour Birding with Nora, photographe d’oiseaux. Il marche sur Android et iOS. Une observation se note en trois touches, et le journal ne quitte jamais le téléphone, sauf si on l’exporte.
- [Assolement](https://113xa.net/assolement-fr) : Que semer pendant trois ans dans une ferme familiale de 80 hectares ? Un programme linéaire en décide et montre ce que coûte une rotation saine : 4,8 % de la marge.
- [EventChecker](https://113xa.net/eventchecker-fr) : Une extension Chrome qui coche les événements de Google Agenda et enregistre la coche dans l’événement lui-même. Elle est encore en développement.
- [Masque Axiom](https://113xa.net/axiom-mask-fr) : J’ai dessiné ce masque dans OpenSCAD pour jouer sous le nom d’Axiom. Les fentes vont du menton au front : les platines restent visibles quand je baisse les yeux.
- [autotag](https://113xa.net/autotag-fr) : Une application de bureau qui nettoie les noms de fichiers, les tags et les pochettes d’une bibliothèque de DJ. Chaque changement est vérifié avant d’être écrit.
- [Cet appareil](https://113xa.net/this-device-fr) : Je voulais un portfolio que l’on ouvre au lieu de le lire. Chaque pièce de l’appareil contient une partie de ma vie, et la 3D est dessinée en direct pendant que vous regardez.

Je cherche un stage en IA à l’étranger pour l’été 2028. [À propos de moi](https://113xa.net/about-fr)

[Alexandre Verrechia](https://113xa.net/fr) / [Projets de code](https://113xa.net/code-fr)

---
Page d’origine: https://113xa.net/pacman-fr
