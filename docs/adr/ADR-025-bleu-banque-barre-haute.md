# ADR-025 — Bleu banque à la place du marine ; barre du haut avec favoris

- Statut : accepté
- Date : 2026-12-12
- Remplace en partie : ADR-020 et ADR-022 (couleur « marine » de la marque)

## Contexte
Arona a demandé quelle couleur domine dans la finance. Le bleu (confiance, stabilité) est de loin la plus courante ; le code « sombre + accent vif » est celui des fintechs. Le marine `#1f1d3d` tirait vers le violet et ne disait pas « finance ». Arona veut aussi une barre en haut à droite comme sur getdesign.md (compteur, « Saved », compte, déconnexion).

## Décision
- **Couleurs** : le marine devient le bleu banque `#13357a` (`--bloc-marine`). Ses jetons d'aplat suivent : carte `#1b3f8a`, puces `#224896` / `#2d55a6`, texte calme `#b8c6e6`. Le lime `#dceeb1` reste la couleur de la marque et de l'action. La page de connexion suit (`--marine`). La palette d'illustration « Marine et lime » devient « Bleu et lime » (`#13357A` / `#0B1F4A` / `#DCEEB1`). Les noms de classes (`.bloc.marine`) sont gardés.
- **Barre du haut** : sur ordinateur, au-dessus du contenu, collée en haut au défilement, alignée à droite :
  - pastille « ★ N icônes » vers le catalogue ;
  - « Favoris N » vers `/icones?favoris=1` ;
  - si connecté : « Mon compte » et « Se déconnecter » ; sinon : « Créer un compte » et « Se connecter » (bouton plein).
  - Angles droits ; elle est masquée sous 960 px, où la barre mobile existe déjà.
- **Favoris** : liste locale au navigateur (`localStorage` `iconif-favoris`, `lib/favoris.ts`), sans compte ni base. Bouton « ☆ Favori » sur la fiche ; filtre « ★ Favoris » dans le catalogue.

## Options rejetées
- **Tout en bleu, sans lime** : rejeté, on ressemblerait à n'importe quelle banque.
- **Favoris en base liés au compte** : rejeté pour l'instant, il faudrait une table et une API pour une fonction qui marche déjà sans compte. On pourra y venir si les favoris doivent suivre l'utilisateur d'un appareil à l'autre.
- **Compteur d'étoiles GitHub** comme sur getdesign.md : rejeté, Iconif n'a pas de dépôt public ; la pastille compte les icônes.

## Conséquences
Toute nouvelle surface « offre » utilise `.bloc.marine` (désormais bleue). DESIGN.md et CLAUDE.md mentionnent le bleu banque.

## Fichiers concernés
`frontend-next/src/app/globals.css`, `lib/api.ts`, `lib/favoris.ts`, `components/Cadre.tsx`, `Cadre.module.css`, `app/icones/GrilleIcones.tsx`, `app/icones/[slug]/FicheIcone.tsx`, `fiche.module.css`, `deploy/keycloak/.../atm.css`, `DESIGN.md`.
