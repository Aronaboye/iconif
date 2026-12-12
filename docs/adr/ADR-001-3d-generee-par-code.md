# ADR-001 — 3D générée par code en SVG

- Statut : remplacé par ADR-002 (2026-12-11)
- Date : 2026-12-11

## Contexte
Le jeu doit exister en 2D et en 3D, rester cohérent sur des dizaines d'icônes et se recolorer à la charte de chaque banque. Les écrans GAB affichent des images fixes à petite résolution.

## Décision
La 3D est produite par un petit moteur sans dépendance (`src/icones3d.mjs`) : polygones extrudés en projection oblique, trois tons par matière (dessus, face, côté), sans ombre ni dégradé. Les tons de marque passent par les variables `--m1` à `--m9` avec une valeur par défaut.

## Options rejetées
- Génération par IA d'images : rendu non reproductible d'une icône à l'autre, pas recolorable, licence floue pour une bibliothèque libre.
- Modélisation dans Blender : cohérente, mais lourde à maintenir et produit du bitmap, pas du vecteur recolorable.

## Conséquences
- Une seule source vectorielle par icône, les PNG/GIF/BMP s'en déduiront à l'export.
- Les formes restent géométriques (pas de courbes organiques complexes) : la main est faite de capsules.

## Fichiers concernés
`src/icones3d.mjs`, `build.mjs`
