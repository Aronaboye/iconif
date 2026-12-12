# ADR-026 — Accueil : titre entouré d'icônes en orbite, puis les cinq rendus

- Statut : accepté
- Date : 2026-12-12
- Complète : ADR-012 (mouvement seulement fonctionnel) par une exception ; ADR-017 (direction « Figma »)

## Contexte
Arona a montré en exemple un écran de lancement où un titre centré est entouré de vignettes qui tournent lentement. Il veut la même idée pour l'accueil, avec nos icônes, puis juste en dessous les différents types d'icônes.

## Décision
- **Haut de page** (`app/_accueil/Orbite.tsx`, `orbite.module.css`) : le titre, le chapô et les boutons sont au centre. Seize vignettes les entourent sur une ellipse, une par rendu : 3D Argile, Verre, Satin, Réel, illustration en plusieurs palettes, 2D et scènes Studio.
  - L'orbite est une seule propriété CSS animée (`@property --rot`, un tour en 150 s) ; les positions viennent de `cos()` et `sin()` et d'unités de conteneur.
  - Les vignettes apparaissent en fondu échelonné.
  - Au survol ou au focus d'une vignette, l'orbite s'arrête et le nom de l'icône s'affiche ; un clic ouvre l'icône dans ce rendu.
  - Les vignettes ont des angles droits et un filet, sans ombre.
  - Une vignette dont la 3D n'existe pas encore passe en 2D, pour ne jamais montrer de case vide.
- **Exception à ADR-012** : cette orbite est décorative. Elle est acceptée à la demande d'Arona, à deux conditions : l'interrupteur « Animations » (`data-fx='off'`) et `prefers-reduced-motion` l'arrêtent.
- **Sous le titre** : la section « Un geste, cinq rendus » présente 2D, Illustration, 3D, Réel et Scènes avec le même geste (prendre les billets), un texte et le nombre d'icônes ; chaque carte mène au catalogue ou à la fiche. Le pavé de guichet passe dans une section à lui, « Essayez vos couleurs ».
- **Mobile (≤ 760 px)** : pas de place pour une ellipse autour du texte. Le texte vient d'abord, puis une bande d'icônes qui défile lentement (deux copies pour boucler, en fondu sur les bords) ; elle s'arrête avec « Animations » coupé ou reduced-motion et devient alors défilable au doigt.
- Le catalogue lit `?rendu=2d|illu` pour ouvrir directement le bon rendu.
- Les scènes prennent les couleurs de la marque au build : fond lime, couleur forte bleu banque, couleur claire blanche.

## Options rejetées
- **Animation en JavaScript image par image** : rejeté, une propriété CSS animée suffit et coûte moins.
- **Ombres portées sous les vignettes**, comme dans l'exemple : rejeté, la direction ADR-017 n'a pas d'ombres.

## Fichiers concernés
`frontend-next/src/app/_accueil/Accueil.tsx`, `accueil.module.css`, `Orbite.tsx`, `orbite.module.css`, `app/icones/GrilleIcones.tsx`, `lib/api.ts` (`sceneUrl`), `icons/build.mjs`.
