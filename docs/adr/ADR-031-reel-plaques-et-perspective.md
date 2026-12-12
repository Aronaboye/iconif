# ADR-031 — Réel pour toutes les icônes (plaques de façade) et perspective réglable

- Statut : accepté
- Date : 2026-12-12
- Complète : ADR-013, ADR-015, ADR-028

## Contexte
La collection Réel n'existait que pour 5 gestes de guichet (carte insérée, rendue, sans contact, code, billets) : le catalogue affichait « Réel à venir » sur 59 icônes. Sur la fiche, la molette ne proposait que trois positions (gauche, face, droite), trop peu pour caler l'icône dans une maquette.

## Décision
1. **Plaque de façade pour toutes les autres icônes.** `blender/scenes.py` importe le SVG de la 2D (`sources/blender/svg`, ADR-028) et le pose sur une plaque d'aluminium brossé à panneau graphite, comme un bouton de guichet : traits en relief métal clair, geste (dernier trait) et points en vert signal, aplats en verre fumé. Deux mises : `engagee` (« Plaque ») et `fente-lumineuse` (« Rétroéclairée », traits émissifs). Les icônes qui ont une scène propre la gardent.
2. **Perspective : 5 angles × 3 hauteurs.** Angles −55°, −35°, 0°, 35°, 55° (`gauche-fort`, `gauche`, `face`, `droite`, `droite-fort`), hauteurs 10°, 34°, 52° (suffixes `-bas`, aucun, `-haut`). La rangée normale garde les identifiants historiques : aucune variante publiée ne change de nom. Rendue pour la mise par défaut et la carte « Sobre » ; les autres mises et designs restent à 3 angles.
3. **Fiche** : molette à 5 crans (resserrés à 38°) et sélecteur « Hauteur de vue » ; une mise sans perspective fine reprend l'angle le plus proche parmi les 3.
4. **Coût** : plaques à 48 échantillons (géométrie simple, débruitage ; écart invisible à 512 px), scènes de guichet à 128 pour les nouvelles vues. Lot reprenable (`rendre.py --sauter-existants`).

## Options rejetées
- **Scène dessinée à la main pour chacune des 59 icônes** : des semaines de travail, et beaucoup d'icônes (alerte, aide, valider) n'ont pas d'objet de guichet à montrer.
- **Rotation libre en 3D dans le navigateur (glb)** : les rendus Cycles (verre, métal, ombres) ne se refont pas en temps réel ; exports toujours via l'API (ADR-012).
- **Toutes les mises × tous les designs × 15 vues** : plus de 5 000 rendus pour la seule carte ; hors de portée de la machine.

## Conséquences
- `VARIANTE_REEL` (Fichiers.java) accepte `(gauche-fort|gauche|face|droite|droite-fort)(-bas|-haut)?`.
- `publier-reel.py` publie les 15 vues ; `build.mjs` compte Réel pour toutes les icônes une fois le lot publié.
- Nouvelle icône : son SVG suffit pour obtenir la plaque ; relancer le lot pour elle.

## Fichiers
`icons/blender/scenes.py`, `icons/blender/rendre.py`, `icons/scripts/publier-reel.py`, `backend/.../fichiers/Fichiers.java`, `frontend-next/src/lib/api.ts`, `frontend-next/src/app/icones/[slug]/FicheIcone.tsx`, `frontend-next/src/components/Molette.tsx`.
