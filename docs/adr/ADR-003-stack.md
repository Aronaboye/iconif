# ADR-003 — Stack : Angular + Spring Boot + Postgres + Liquibase + Keycloak

- Statut : accepté ; site Angular remplacé par Next.js, ADR-016 (2026-12-12)
- Date : 2026-12-11

## Contexte
ATM Studio devient un produit publié (site, comptes, offres payantes, export). L'équipe a choisi une base qu'elle maîtrise déjà.

## Décision
- Site : Angular 22, composants autonomes et signaux, public sans connexion ; Keycloak en `check-sso` pour les comptes.
- API : Spring Boot 4.1 (Java 21), resource server JWT, `JdbcClient` pour l'accès aux données.
- Base : Postgres 17, migrations Liquibase (changelog YAML + changesets SQL avec rollback). Le catalogue (`0002-catalogue.sql`) est généré par `icons/build.mjs` et rejoué à chaque changement.
- Identité : Keycloak 26, realm `atm-studio`, inscription ouverte, rôle `admin` pour l'équipe.
- Rendu d'export : JSVG (SVG → image) et ImageIO (PNG, BMP, GIF) côté serveur.
- Ports locaux : Postgres 5437, Keycloak 8184, API 8097, site 4310. Réseau Docker sur un sous-réseau fixe (10.231.0.0/24), les plages automatiques du poste étant épuisées.

## Options rejetées
- Site statique sans backend (proposé le 2026-12-11) : suffisant pour un catalogue, mais Arona veut dès le départ comptes, offres et export serveur.
- Offre portée par un rôle Keycloak : un retrait d'offre n'agirait qu'à l'expiration du jeton. L'offre est en base, relue à chaque requête.

## Conséquences
- Un abonnement se pose par e-mail, avant même la création du compte.
- L'export lourd (lots, écrans 1024 × 768) tourne sur l'API : à surveiller en charge.

## Fichiers concernés
`docker-compose.yml`, `deploy/keycloak/atm-studio-realm.json`, `backend/`, `frontend/`
