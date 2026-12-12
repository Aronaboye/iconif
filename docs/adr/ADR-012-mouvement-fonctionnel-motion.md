# ADR-012 — Mouvement fonctionnel avec Motion (version JavaScript) et View Transitions

- Statut : accepté ; option Next.js rouverte par ADR-016 (2026-12-12)
- Date : 2026-12-12
- Précise : ADR-011 (« aucune animation décorative » reste la règle)

## Contexte
Après étude d'icons.lndev.me et de motion.dev, Arona a validé quatre améliorations : bloc de code à copier, actions au survol dans la grille, transition de la grille vers la fiche d'une icône, pavé de GAB pilotable au clavier avec retour élastique, interrupteur « Animations ». Il avait aussi envisagé de migrer le site sur Next.js pour accéder à cet écosystème.

## Décision
- **Seul le mouvement qui explique quelque chose est permis** : où va l'icône (grille → fiche), ce que fait la touche (elle s'enfonce), ce qui change (recoloration, parcours). Toujours pas de révélation au défilement, de parallaxe ni de décor animé.
- **Transitions de page** : View Transitions natives du navigateur via `withViewTransitions()` du routeur Angular. L'icône cliquée reçoit le nom `icone-vedette` et se pose sur l'écran du GAB de sa fiche (`--vt` dans `app-ecran-gab`). Fondu de 180 ms pour le reste.
- **Gestes** : bibliothèque `motion` en version JavaScript (`animate`, `press`), sans React. Ressort à l'appui des touches du pavé.
- **Pavé au clavier** (quand il est visible et que le focus n'est pas dans un champ) : 0 à 9, * et # sélectionnent une touche ; Échap = Annuler (couleurs d'origine) ; Retour arrière = Corriger (palette suivante) ; Entrée = Valider (catalogue).
- **Interrupteur « Animations »** en bas du rail, mémorisé (`localStorage` `atm-fx`). Coupe tout (`data-fx="off"` sur `<html>`), en plus de `prefers-reduced-motion` et des navigateurs pilotés par des tests. Garde unique : `motionOK()` dans `core/motion.ts`.
- **Copier / télécharger depuis la grille** : le téléchargement passe par `POST /api/exports`, qui applique les droits de l'offre (ADR-004) ; on ne fabrique jamais dans le navigateur un fichier recoloré réservé au Pro. Les liens 3D copiés pointent vers les fichiers aux couleurs d'origine, déjà publics.

## Options rejetées
- **Migrer sur Next.js pour utiliser Motion** : Motion existe en JavaScript pur ; la migration n'apporte rien pour ces besoins et remplacerait ADR-003. À rouvrir seulement pour publier un paquet de composants React (`@atm-studio/icons`), qui peut d'ailleurs vivre à côté du site.
- **Recolorer et télécharger la 3D dans le navigateur depuis la grille** : contournerait les droits par offre (ADR-004).
- **Révélations au défilement et décor 3D façon motion.dev** : rejetés par Arona dès la v4 (« fait IA »).

## Conséquences
- Nouvelle dépendance front : `motion` (MIT).
- Navigateurs sans View Transitions : navigation instantanée, sans erreur.
- Premier test unitaire du front : `core/extraits.spec.ts` (génération des extraits SVG / React / Angular).

## Fichiers concernés
`frontend/src/app/core/motion.ts`, `frontend/src/app/core/extraits.ts`, `frontend/src/app/shared/code.ts`, `frontend/src/app/app.config.ts`, `frontend/src/app/app.ts`, `frontend/src/app/pages/accueil.ts`, `frontend/src/app/pages/icones.ts`, `frontend/src/app/pages/icone.ts`, `frontend/src/app/shared/ecran-gab.ts`, `frontend/src/styles.css`, `frontend/package.json`
