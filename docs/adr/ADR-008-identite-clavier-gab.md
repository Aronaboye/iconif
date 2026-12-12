# ADR-008 — Identité « clavier de GAB » : noir et blanc, touches de fonction, aucun effet décoratif

- Statut : remplacé par ADR-010 (2026-12-11)
- Date : 2026-12-11

## Contexte
Arona veut un branding « plus original et innovant », propre, sans rien qui « fasse IA », en s'inspirant d'iconoir.com. Les versions précédentes accumulaient des marqueurs de sites générés : lueurs colorées, grain, révélations au défilement, défilement doux, boutons magnétiques, étiquettes à trait, et un duo terracotta / crème proche de la marque Claude.

## Décision
- Base noir et blanc ; seule couleur de marque : les touches de fonction d'un pavé de GAB (Valider vert, Corriger jaune, Annuler rouge), chacune avec son sens.
- Logo : les trois touches empilées. Boutons dessinés comme des touches.
- Offres présentées comme des tickets de GAB. JetBrains Mono réservée aux données.
- Suppression de GSAP et Lenis ; plus d'animation décorative.
- Thème de connexion Keycloak aligné (fond noir, bouton Valider).

## Options rejetées
- Garder l'ambiance « nuit » vert canard avec lueurs (v2) : jugée « IA ».
- Copier iconoir (noir et blanc pur sans couleur) : pas d'identité propre ; on garde sa sobriété, on ajoute le code couleur du guichet.

## Conséquences
- Les icônes 3D gardent leur palette (vert canard, terracotta) : c'est le contenu, recolorable (ADR-006).
- Les alias `--t500`, `--accent`… de styles.css pointent maintenant vers l'encre et le vert Valider.

## Fichiers concernés
`frontend/src/styles.css`, `frontend/src/app/shared/logo.ts`, `frontend/src/app/shared/recu.ts`, `frontend/src/app/pages/accueil.ts`, `frontend/src/app/pages/tarifs.ts`, `frontend/src/app/core/motion.ts`, `deploy/keycloak/themes/atm-studio/`
