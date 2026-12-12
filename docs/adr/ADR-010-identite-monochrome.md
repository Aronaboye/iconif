# ADR-010 — Identité monochrome, sans contours ni couleurs d'interface

- Statut : remplacé par ADR-011 (2026-12-12)
- Date : 2026-12-11
- Remplace : ADR-008

## Contexte
Arona a jugé la v4 encore « IA » : les contours (cartes, champs, boutons, listes bordés d'un filet) et le code vert / jaune / rouge des touches de fonction. Il veut un branding professionnel.

## Décision
- Monochrome : encre `#0B0B0C`, blanc, gris `#6B6B6E` ; surfaces en aplats `#F4F4F2` / `#EBEBE8`.
- Aucun contour : `--filet` vaut `transparent` ; seuls les tableaux gardent des séparateurs de lignes (`--sep #ECECEA`).
- Boutons pleins sans relief : noir pour l'action principale, gris pour le reste. Champs, listes déroulantes et nuancier en aplat gris, anneau noir de 2 px au focus.
- Logo d'une seule couleur : la fente du guichet et la carte qui en sort.
- La couleur vient uniquement du contenu : les icônes et la charte des banques dans les écrans générés (touches de fonction pleines à la couleur de la banque).
- On garde de la v4 : les tarifs en tickets, le pavé de démonstration (touches neutres), la monospace pour les données, l'absence d'animation décorative.

## Options rejetées
- Code couleur Valider / Corriger / Annuler (ADR-008) : jugé « IA » et peu professionnel par Arona.
- Cartes et champs bordés d'un filet : idem.

## Conséquences
- Les alias `--valider`, `--accent` pointent sur l'encre ; `--annuler` ne sert plus qu'aux messages d'erreur.
- Thème Keycloak aligné (bouton noir, champs en aplat, logo monochrome).

## Fichiers concernés
`frontend/src/styles.css`, `frontend/src/app/shared/*.ts`, `frontend/src/app/pages/*.ts`, `frontend/src/app/core/ecrans.ts`, `frontend/public/favicon.svg`, `deploy/keycloak/themes/atm-studio/`
