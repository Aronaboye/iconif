# ADR-018 — Angles droits partout, aucun bord arrondi

- Statut : accepté ; exception : interrupteurs arrondis (ADR-022)
- Date : 2026-12-12
- Remplace : la partie « rayons et pilules » d'ADR-017

## Contexte
Arona ne veut aucun bord arrondi sur le site : « tout à 90° », comme l'interface de getdesign.md.

## Décision
- Tous les `border-radius` du site valent 0 ; les jetons `--r-*` valent 0. Boutons, filtres, segments, champs, cartes, aplats, rail, ticket, écran du GAB, pastilles de couleur : rectangles.
- Les petites icônes d'interface dessinées en SVG (logo, copier, pause) perdent leurs `rx`.
- La molette de position devient un carré fixe à filet noir ; seule l'aiguille tourne. Survol et focus : fond lime.
- Le reste d'ADR-017 (monochrome, aplats pastel, Inter + JetBrains Mono, pas d'ombres) est inchangé.

## Options rejetées
- **Garder la molette ronde** : demande explicite « tout à 90° » ; le carré fixe avec aiguille garde la lecture d'un sélecteur rotatif.

## Conséquences
- Toute nouvelle règle CSS du site utilise `border-radius: 0` (ou n'en met pas).
- Les icônes du catalogue (2D, 3D, Réel) ne sont pas concernées : ce sont des contenus, pas l'interface.

## Fichiers concernés
`frontend-next/src/**/*.css`, `frontend-next/src/components/Molette.*`, `Logo.tsx`, `Code.tsx`, `Parcours.tsx`, `GrilleIcones.tsx`.
