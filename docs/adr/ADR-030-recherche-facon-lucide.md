# ADR-030 — Recherche par mots-clés et catalogue « façon Lucide »

- Statut : accepté
- Date : 2026-12-12

## Contexte
Arona a demandé de s'inspirer de lucide.dev. La force de Lucide tient moins à ses icônes qu'à la façon de les trouver et de les utiliser : des mots-clés par icône, des réglages en direct gardés dans l'URL, des raccourcis clavier, des icônes liées. Avant ce changement, la recherche d'Iconif ne portait que sur le nom, la consigne et le slug : « cash », « pin » ou « biométrie » ne trouvaient rien.

## Décision
- **Mots-clés par icône**, dans `icons/src/mots-cles.mjs` : synonymes en français et en anglais, sans marque ni devise réelle. Le build refuse une icône qui n'en a pas.
  - Ils sont stockés en base dans `icone.mots_cles`, séparés par « | » : changeset `0006`, rempli par `0002`.
  - L'API les sert dans `Icone.motsCles`.
- **Recherche** (`frontend-next/src/lib/recherche.ts`, testée) :
  - insensible aux accents et à la casse ;
  - chaque mot de la requête doit être trouvé ;
  - ordre des résultats : nom > mot-clé > consigne ou famille ;
  - la vignette affiche le mot-clé qui a fait remonter l'icône ;
  - les compteurs des familles suivent la recherche.
- **Catalogue** :
  - recherche, famille, rendu, collection, style, couleur et taille des vignettes sont gardés dans l'URL, donc partageables ;
  - curseur de taille des vignettes ;
  - raccourcis : `/` ou Ctrl+K pour chercher, Échap pour vider, Maj+clic pour copier le SVG (ou le lien en 3D), Alt+clic pour copier le nom, `?` pour l'aide.
- **Fiche** :
  - mots-clés cliquables, qui relancent la recherche ;
  - nom copiable ;
  - bloc « Dans d'autres familles », calculé à partir des mots-clés partagés.
- **Accueil** : champ de recherche dans le titre.

## Options rejetées
- **Ctrl+clic pour copier le nom, comme chez Lucide** : rejeté, Ctrl+clic doit garder son rôle habituel (ouvrir dans un nouvel onglet) ; on utilise Alt+clic.
- **Épaisseur de trait continue, comme chez Lucide** : rejeté, nos graisses sont 6 styles dessinés (ADR-007) et l'export passe par l'API.
- **Paquets npm par framework** : rejeté pour l'instant, la distribution passe par l'export de l'API, qui applique les droits des offres (ADR-004, ADR-012).
- **Mots-clés générés automatiquement** : rejeté, des synonymes écrits à la main sont plus justes, surtout pour le vocabulaire local (DAB, GAB, mobile money).

## Fichiers concernés
`icons/src/mots-cles.mjs`, `icons/build.mjs`, `backend/.../0006-mots-cles.sql`, `Catalogue.java`, `frontend-next/src/lib/recherche.ts` (et son test), `app/icones/GrilleIcones.tsx`, `app/icones/[slug]/`, `app/_accueil/Accueil.tsx`.
