# ADR-006 — Recoloration de la 3D par remplacement de teintes

- Statut : accepté
- Date : 2026-12-11

## Contexte
Arona veut pouvoir changer les couleurs des images 3D. Elles sont en bitmap (ADR-002) et le crédit ElevenLabs est épuisé : impossible de regénérer chaque palette.

## Décision
Chaque pixel proche d'une des deux teintes de marque prend la nouvelle teinte en gardant son ombrage : vert canard `#1F4E55` → teinte principale, terracotta `#D2603A` → accent. Le crème, l'or, les billets, la peau et le métal sont exclus par seuils de teinte, saturation et luminosité. Même algorithme dans le navigateur (`frontend/src/app/core/recolor.ts`, aperçu en direct) et dans l'API (`backend/.../export/Recolor.java`, export Pro). Réglé sur 5 icônes × 6 palettes.

## Options rejetées
- Regénérer chaque palette par IA : coûteux, lent, incohérent d'une génération à l'autre.
- Filtre CSS `hue-rotate` : décale aussi le crème, l'or et la peau.

## Conséquences
- Les deux implémentations doivent rester identiques (seuils dans `PRINCIPALE` / `ACCENT`).
- Une future icône 3D doit être peinte avec les mêmes deux teintes de marque pour rester recolorable.
- ADR-002 : la conséquence « la 3D ne se recolore pas » est levée.

## Fichiers concernés
`frontend/src/app/core/recolor.ts`, `backend/src/main/java/sn/atmstudio/export/Recolor.java`, `backend/src/main/java/sn/atmstudio/export/Exports.java`
