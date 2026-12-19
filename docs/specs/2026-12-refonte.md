# Spec: refonte de verral.net (première itération)

**Objectif.** Remplacer l'ancien site par un site bilingue en deux univers : Ingénieur (décrocher un stage de M2 ou un premier emploi en science des données) et Axiom (obtenir des bookings).

**Dans cette itération**
- Pages `/fr` et `/en` : accueil, Ingénieur, Axiom (avec ancre `#booking`), 404.
- Redirection de `/` vers la langue du visiteur (cookie, puis `Accept-Language`).
- Thème clair ou sombre sans flash, mémorisé.
- En-têtes de sécurité de base. Payload installé, admin sur `/admin`.

**Plus tard**
- Collections Payload : projets, morceaux, dates, photos, FAQ, demandes de booking.
- Formulaire de booking avec stockage et notification.
- CSP par hachages, Postgres (Neon) et Vercel Blob en production, domaine verral.net, redirection de verr.al.

**À fournir par Alexandre** : pochettes de Prison et Til Sunrise, dates passées et à venir, textes LinkedIn à reprendre, validation de la police et de la fenêtre de l'extrait de Power.
