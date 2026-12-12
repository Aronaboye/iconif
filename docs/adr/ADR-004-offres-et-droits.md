# ADR-004 — Offres Libre / Pro / Studio et droits d'export

- Statut : accepté
- Date : 2026-12-11

## Contexte
Le modèle économique repose sur une 2D libre et une 3D et des formats de guichet payants.

## Décision
Une seule source de vérité côté API : `sn.atmstudio.compte.Offre`.
- Libre : 2D (SVG, PNG) jusqu'à 12 icônes par export, aperçu 3D 512 px.
- Pro et Studio : 3D 1024 px, BMP et GIF, écrans 800 × 600 et 1024 × 768, lots sans limite.
Un refus de droit répond 402 avec un message lisible, affiché tel quel par le site.

## Options rejetées
- Filigrane sur la 3D libre : abîme la démonstration ; la taille (512 px) et la mention suffisent.

## Conséquences
- Les prix et les limites affichés sur la page Tarifs doivent suivre `Offre`.

## Fichiers concernés
`backend/src/main/java/sn/atmstudio/compte/Offre.java`, `backend/src/main/java/sn/atmstudio/export/Exports.java`, `frontend/src/app/pages/tarifs`
