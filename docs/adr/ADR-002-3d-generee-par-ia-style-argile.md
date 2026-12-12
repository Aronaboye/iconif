# ADR-002 — 3D en style argile, générée par IA (ElevenLabs)

- Statut : accepté
- Date : 2026-12-11
- Remplace : ADR-001

## Contexte
La 3D vectorielle générée par code (ADR-001) a été jugée pas assez belle par Arona. La référence attendue est le style des icônes de services du portfolio (`Portfolio/public/images/services/*.webp`) : rendu argile mat, formes arrondies, vert canard, terracotta, crème, or.

## Décision
La 3D est générée par IA via ElevenLabs (modèle gpt-image-2.5-sunburst), avec deux icônes du portfolio branchées comme références de style, puis détourée sur fond transparent. Le prompt de style est commun à toutes les icônes et versionné dans `icons/src/prompts3d.mjs`.
La 2D au trait reste vectorielle et générée par code : c'est elle qui se recolore à la charte de chaque banque.

## Options rejetées
- 3D vectorielle par code (ADR-001) : cohérente et recolorable, mais rendu jugé trop plat.

## Conséquences
- La 3D est du bitmap (PNG) : elle ne se recolore pas par variable. Recolorer pour une banque = regénérer avec sa palette.
- La cohérence d'une icône à l'autre dépend du prompt commun et des références : à contrôler à chaque lot.
- Licence : vérifier les conditions d'ElevenLabs et du modèle pour une redistribution publique avant de publier le jeu comme « libre ».
- Coût : environ 0,07 $ par image générée (tarif affiché le 2026-12-11).

## Fichiers concernés
`icons/src/prompts3d.mjs`, `icons/src/choix-3d.json`, `icons/scripts/detourer-3d.py`, `icons/dist/3d/`

## Complément du 2026-12-11
- Référence de style ajoutée : `icons/sources/3d/carte-retirer/v4.png` (validée par Arona).
- Variante retenue par icône : `icons/src/choix-3d.json`. Détourage local (`scripts/detourer-3d.py`) : fond transparent, ombre gardée en noir semi-transparent. Si un bord blanc gêne sur fond sombre, repasser l'icône dans birefnet-v2 (ElevenLabs, environ 0,6 centime l'image).
