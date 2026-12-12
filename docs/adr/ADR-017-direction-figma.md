# ADR-017 — Direction « Figma » : monochrome, pilules noires, aplats pastel

- Statut : accepté ; rayons et pilules remplacés par ADR-018 (angles droits)
- Date : 2026-12-12
- Remplace : ADR-011 (identité « Gemini »)

## Contexte
Arona a choisi la direction « figma » de getdesign.md (`npx getdesign@latest add figma`, source gardée dans `docs/design-figma.md`) pour le site Next.js (ADR-016).

## Décision
- **Cadre monochrome** : toile blanche, encre noire `#000`, pas de gris moyen pour le texte (la graisse porte la hiérarchie). Le rail de navigation à gauche est gardé (structure ADR-011), repeint.
- **Actions** : pilules uniquement. Action principale en pilule **noire** à texte blanc ; secondaire en pilule gris très clair `#f7f7f5`. État choisi (filtres, segments) = surface noire. Magenta `#ff3d8b` réservé à une seule action promotionnelle par page.
- **Profondeur** : pas d'ombres ; filets 1 px `#e6e6e6` (cartes, champs). Ombre douce seulement pour les menus flottants.
- **Aplats pastel** (lime `#dceeb1`, lilas `#c5b0f4`, crème `#f4ecd6`, menthe, rose, corail, marine `#1f1d3d`) pour les sections de récit, rayon 24, marge interne 48, un seul visible à la fois, séparés par du blanc. Classe `.bloc <couleur>`.
- **Typographie** : Inter variable (substitut libre de figmaSans) en graisses fines (320–340 texte et titres, 480 boutons, 540 sous-titres), titres très grands avec approche négative ; JetBrains Mono en majuscules pour les étiquettes et le ticket. Chargées par `next/font`.
- **Rayons** : 8 (champs, vignettes), 24 (cartes, aplats), 32 (grands panneaux), pilule 50.

## Options rejetées
- **Reprendre figmaSans / figmaMono** : polices propriétaires de Figma ; substituts libres recommandés par la source.
- **Reprendre le nom, le logo ou la barre de navigation haute de Figma** : on emprunte un langage visuel, pas une marque ; le rail d'ATM Studio reste.
- **Garder le bleu ciel Gemini pour l'action principale** : contraire au cœur monochrome de la direction choisie.

## Conséquences
- `frontend-next/src/app/globals.css` porte les jetons ; les composants gardent leurs alias (`--encre`, `--gris`, `--puce`…), donc la bascule passe surtout par les jetons.
- Les aplats sont posés sur : parcours de l'accueil (lime), ticket Pro de l'accueil et tickets des tarifs (crème), questions des tarifs (lime), demande Studio (lilas).
- Le contenu (icônes 3D, chartes des banques sur l'écran du GAB) garde ses couleurs.
- DESIGN.md passe en v7.

## Fichiers concernés
`frontend-next/src/app/globals.css`, `frontend-next/src/app/layout.tsx`, modules CSS des pages, `DESIGN.md`, `docs/design-figma.md`.
