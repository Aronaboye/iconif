# ADR-027 — Le bleu banque devient la couleur de l'action et du logo

- Statut : accepté
- Date : 2026-12-12
- Remplace en partie : ADR-017 (pilules noires pour l'action principale) ; complète ADR-025

## Contexte
L'ADR-025 avait remplacé le marine par le bleu banque `#13357a`, mais ce jeton ne servait qu'aux blocs « offres » (tickets des tarifs, reçu Pro en bas de l'accueil). Boutons, liens, interrupteurs et logo restaient noirs. Arona a constaté que « le branding n'a pas changé comme on l'avait décidé » : le bleu doit se voir au premier coup d'œil.

## Décision
- **Thème clair** : `--primaire` et `--lien` passent à `#13357a`, survol `#0e2860`. Ce jeton sert aux boutons principaux, aux liens, aux interrupteurs, aux segments choisis et au trait du rail actif. Les `.bloc` du thème sombre suivent.
- **Lime** `#dceeb1` : couleur d'accent (étiquettes, fond du rail actif, boutons sur fond bleu, offre Pro).
- **Logo et favicon** : carré bleu banque, cases blanches, case lime avec la flèche. C'est le même logo dans les deux thèmes ; le favicon du thème Keycloak suit.
- **Page de connexion** : bouton principal, focus et cases à cocher en bleu banque en clair ; le sombre garde le lime.
- **Thème sombre** : inchangé, accent `#d6ff3a` (ADR-019).
- **Illustration** : palette par défaut « Bleu et lime » (`#13357A` / `#0B1F4A` / `#DCEEB1`), placée en tête ; Lilas reste au choix, en avant-dernier. Les défauts internes de l'API (`Illustration.java`, `illustration.mjs`) ne changent pas, le site envoie toujours ses couleurs.
- **Titres et texte courant** : restent noirs, pour la lisibilité.

## Options rejetées
- **Garder le bleu pour les seules offres** : rejeté, la marque restait noir et blanc.
- **Titres en bleu** : rejeté, trop de bleu, et les titres se lisent mieux en noir.
- **Lime comme couleur des boutons en clair** : rejeté, trop peu de contraste avec un texte blanc et trop « fintech », pas assez « finance ».

## Fichiers concernés
`frontend-next/src/app/globals.css`, `components/Logo.tsx`, `public/favicon.svg`, `lib/api.ts`, `deploy/keycloak/themes/atm-studio/login/resources/css/atm.css` et `img/favicon.svg`.
