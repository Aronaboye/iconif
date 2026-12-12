# ADR-011 — Identité « Gemini » : cadre produit, pilules, bleu ciel

- Statut : remplacé par ADR-017 (2026-12-12)
- Date : 2026-12-12
- Remplace : ADR-010 ; remplace la partie « typographie » d'ADR-007

## Contexte
Arona a fourni l'analyse getdesign.md du design de Gemini (`docs/design-gemini.md`) et demandé de l'appliquer tel quel au site, après la v5 monochrome (ADR-010).

## Décision
- **Cadre produit** : rail blanc fixe de 288 px à gauche (logo, navigation en pilules, connexion et action principale en bas), zone principale blanc cassé `#faf9f9`, une tâche centrée par écran, pied de page légal sur une ligne. Sous 960 px le rail se replie derrière un bouton.
- **Couleurs** : une seule couleur de remplissage, le bleu ciel `#9dd2ff` avec libellé **noir**, réservée à l'action principale (« Se connecter », « Parcourir », « Passer en Pro »). Bleu `#0b57d0` pour les liens texte seulement. Encre `#1f1f1f`, gris `#444746`, puce `#f2f0f0` pour les boutons secondaires et l'élément actif du rail.
- **Formes** : tous les contrôles sont des pilules ; cartes à rayons 20 / 28 / 32 / 40 px. Aucun contour : séparation par le ton (blanc sur `#faf9f9`) et deux ombres douces.
- **Atmosphère** : un seul halo bleu flou (`#c2e2fd`) derrière la tâche principale de l'accueil, jamais derrière le rail.
- **Typographie** : Google Sans Flex seule (Google Fonts, OFL), graisses légères (320 pour l'affiche, 350 pour les titres, 500 à 540 pour les contrôles). Plus de monospace : les données gardent des chiffres tabulaires.
- **Inchangé** : la couleur du contenu (icônes, chartes des banques dans les écrans générés), le pavé de démonstration, les tarifs en tickets, aucune animation décorative.

## Options rejetées
- Garder Cabinet Grotesk + General Sans (ADR-007) : Arona veut le design appliqué tel quel ; la police fait partie du rendu.
- Libellé blanc sur le bleu ciel : contraste insuffisant (environ 1,7:1) ; le noir donne plus de 12:1.
- Monochrome strict (ADR-010) : remplacé à la demande d'Arona.

## Conséquences
- Les alias de la v5 (`--encre`, `--accent`, `--valider`, `.btn.noir`…) pointent sur les jetons Gemini, pour ne pas réécrire chaque composant.
- Le pied de page noir disparaît au profit d'une ligne légale.
- Thème Keycloak aligné (fond blanc cassé, carte blanche, bouton bleu ciel, Google Sans Flex).
- Dépendance à Google Fonts pour la police (chargée depuis `fonts.googleapis.com`).

## Fichiers concernés
`frontend/src/styles.css`, `frontend/src/index.html`, `frontend/src/app/app.ts`, `frontend/src/app/pages/*.ts`, `frontend/src/app/shared/*.ts`, `deploy/keycloak/themes/atm-studio/`, `DESIGN.md`
