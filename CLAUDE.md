# Iconif (ex-ATM Studio) — Les icônes de la finance

Bibliothèque d'icônes pour la finance (applications bancaires et mobiles, mobile money, banque en ligne, guichets automatiques), en 2D, en 3D et en illustration, avec export au format de chaque canal (ADR-022). Voir README.md, DESIGN.md (système de design, à respecter pour toute interface).

- `icons/` : source des icônes. 2D écrite en code (`src/icones2d.mjs`), illustration dérivée de la 2D (`src/illustration.mjs`), 3D générée par ElevenLabs puis détourée. `node icons/build.mjs` régénère `dist/` et le changeset `0002-catalogue.sql` ; ne jamais éditer `icons/dist/` ni ce changeset à la main.
- `backend/` : API Spring Boot (port 8097). `frontend-next/` : site Next.js (port 4310, ADR-016) ; l'ancien site Angular est supprimé. `npm run dev`, `npm test` (vitest), `npm run build`.
- `docker compose up -d` : Postgres 5437, Keycloak 8184 (admin/admin). Comptes de démo : admin@atmstudio.local / admin, pro@atmstudio.local / pro, libre@atmstudio.local / libre.

## Décisions d'architecture

Avant de modifier la base, l'authentification, les offres, le paiement ou un composant externe, lire `docs/adr/` (registre : `docs/adr/ADR-000-registre.md`).
Ne suivre que les ADR au statut « accepté ». Ne jamais reproposer une option listée dans « Options rejetées » sans le signaler.

- 3D en style argile générée par IA (ElevenLabs) puis détourée ; la 2D reste vectorielle et recolorable (ADR-002, remplace ADR-001).
- Stack Spring Boot 4.1 + Postgres + Liquibase + Keycloak ; offre en base, pas en rôle Keycloak (ADR-003).
- Droits d'export par offre dans `Offre.java`, seule source de vérité (ADR-004).
- Paiement Wave + Orange Money direct, offre posée par l'équipe au lancement (ADR-005).
- 3D recolorable : remplacement de teintes, même algorithme navigateur et API (ADR-006).
- 3D en 4 collections (argile, bloc, satin, verre) générées sur Higgsfield ; 2D en 12 styles `<forme>-<graisse>` ; typographie remplacée par ADR-011 (ADR-007).
- Collection 3D `reel` photoréaliste rendue sous Blender par scripts (`icons/blender/`), neutre, sans marque réelle (ADR-013).
- Collection `reel` : variante `<mise>--<vue>--<design>` ; 6 mises en scène (flèches autorisées, vert du voyant) × 3 vues × 4 designs pré-rendus, autres designs sur demande Studio ; pas de recoloration ; molette de position sur le site (ADR-015, remplace ADR-014 en partie).
- Site en Next.js (`frontend-next/`, port 4310), Angular supprimé après migration complète ; keycloak-js, jetons Gemini, Motion React, rewrites `/api` vers l'API (ADR-016, rouvre l'option rejetée dans ADR-012).
- Direction « Figma » : monochrome noir et blanc, pilules noires pour l'action principale, aplats pastel (un par écran) pour le récit, Inter + JetBrains Mono, pas d'ombres ; rail gardé (ADR-017, remplace ADR-011).
- Angles droits partout : aucun `border-radius` sur le site, boutons rectangulaires, molette carrée (ADR-018).
- Deux thèmes : clair (Figma) et sombre façon getdesign.md (#0d0d0e, accent #d6ff3a, titres en capitales grasses), interrupteur dans le rail ; les `.bloc` pastel gardent des jetons clairs (ADR-019).
- Marque : bleu banque #13357a pour l'action, les liens et le logo (ADR-027), lime #dceeb1 en accent (étiquettes, rail actif, Pro), ex-marine (ADR-025), noir pour l'encre ; lilas retiré, pas de crème, rose, menthe, corail ni magenta (ADR-020, ADR-022).
- Interrupteurs du rail arrondis (pilule) : seule exception aux angles droits (ADR-022).
- Marque visible « Iconif » (icônes finance), logo grille 2×2 avec case lime qui monte (`components/Logo.tsx`) ; identifiants techniques `atm-studio`/`sn.atmstudio` gardés ; famille Bourse (8 icônes) (ADR-023) ; famille Application mobile (8 icônes : notification, Face ID, empreinte, QR, sans contact, carte virtuelle, envoi, objectif).
- Rendu « Illustration » : 48 icônes générées depuis la 2D (`icons/src/illustration.mjs` → `dist/illu/` maîtres à jetons), options (couleurs, trait, fond/bordure, ombre, décor, hachures) appliquées par l'API (`Illustration.java`), droits de la 2D (ADR-021).
- Mouvement seulement fonctionnel : Motion (`motion/react` depuis ADR-016) + View Transitions, interrupteur « Animations », garde `motionOK()` ; téléchargements toujours via l'API d'export (ADR-012) ; exception : orbite d'icônes autour du titre de l'accueil, coupée par « Animations » et reduced-motion (ADR-026).
- Barre du haut (icônes, Favoris, compte, connexion) sur ordinateur (ADR-025) ; favoris aussi en base quand on est connecté, fusionnés à la connexion (`/api/favoris`, ADR-029).
- Recherche par mots-clés (`icons/src/mots-cles.mjs`, obligatoires pour toute nouvelle icône), état du catalogue dans l'URL, raccourcis clavier, icônes liées sur la fiche (ADR-030).
- 3D manquante rendue sous Blender depuis la 2D (`scripts/svg-blender.mjs` → `blender/extruder.py` → `scripts/publier-extrude.py`), sans jamais écraser un rendu IA (ADR-028).
- Scènes illustrées dessinées à la main (12 : guichet, sans contact, solde, bourse, épargne, QR, envoi, Face ID, empreinte, notification) réservées au Studio (`Offre.scenes`, aperçu public 320 px) ; Réel étendu à billets-prendre, code-saisir, carte-retirer et carte-sans-contact, 3 mises chacun (ADR-024).
- Réel pour toutes les icônes : plaque de façade générée depuis la 2D (Plaque / Rétroéclairée) ; perspective 5 angles × 3 hauteurs (mise par défaut, carte Sobre), molette + hauteur sur la fiche ; lot `rendre.py --sauter-existants` (ADR-031).
- Page « Soutenir » (/soutenir) façon Lucide : paliers en FCFA, demande envoyée à `/api/demandes`, paiement Wave/Orange Money par l'équipe, sponsors dans `lib/soutien.ts` (ADR-032).
- Open source (open core) : code + 2D sous MIT, 3D/Réel/scènes hors dépôt, contributions DCO (`git commit -s`), `icons/dist/` non versionné (ADR-033).
- Générateur d'écrans (/ecrans) : 18 écrans numérotés PIC, FR/EN, PNG/BMP/ZIP dessinés dans le navigateur, export Pro (ADR-009).
- Thème de connexion Keycloak `atm-studio` (deploy/keycloak/themes), monté par docker-compose.
