# Iconif

*Les icônes de la finance — finance icons.*

Icônes libres pour les applications bancaires, le mobile money, la banque en ligne, la bourse et les guichets automatiques : 64 icônes en 2D, 12 styles (`arrondi`/`net` × 6 graisses), recolorables, avec mots-clés de recherche FR/EN.

*Free icons for banking apps, mobile money, online banking, trading and ATMs: 64 2D icons in 12 styles, recolorable, with FR/EN search keywords.*

## Ce qui est libre / What is open

| Dans ce dépôt (MIT) | Hors du dépôt (offres Pro et Studio) |
|---|---|
| Dessin des icônes 2D (`icons/src/icones2d.mjs`) et le build qui produit les 12 styles | Rendus 3D (argile, bloc, satin, verre) et collection Réel |
| Rendu « Illustration » dérivé de la 2D | Scènes illustrées dessinées à la main |
| Site (Next.js), API (Spring Boot), scripts Blender | Sources de rendu et fichiers générés par IA |

Le code et les icônes 2D sont sous licence [MIT](LICENSE). Le nom et le logo « Iconif » ne sont pas couverts par la licence : un fork doit porter un autre nom.
*Code and 2D icons are MIT. The “Iconif” name and logo are not covered by the license.*

## Démarrer / Getting started

Prérequis : Node 22, Java 21, Docker.

```bash
docker compose up -d                      # Postgres 5437, Keycloak 8184 (admin/admin, local uniquement)
cd icons && node build.mjs && cd ..       # icônes 2D → icons/dist, catalogue, changeset Liquibase
cd backend && ./mvnw spring-boot:run      # API sur http://localhost:8097
cd frontend-next && npm ci && npm run dev # site sur http://localhost:4310
```

Comptes de démonstration (Keycloak local seulement) : `admin@atmstudio.local` / `admin`, `pro@atmstudio.local` / `pro`, `libre@atmstudio.local` / `libre`. **Ces mots de passe ne servent qu'en développement** ; en production, tout passe par des variables d'environnement (`DB_PASSWORD`, etc.).

Sans les fichiers 3D, le site affiche la 2D et l'illustration ; les collections 3D apparaissent « à venir ».

## Organisation

| Dossier | Contenu |
|---|---|
| `icons/` | Liste des icônes, dessin 2D, mots-clés, build, scripts Blender |
| `backend/` | API : catalogue, fichiers, export, comptes, offres, favoris, demandes |
| `frontend-next/` | Site (Next.js) |
| `deploy/` | Thème Keycloak, export du realm de démonstration |
| `docs/adr/` | Décisions d'architecture (registre : `ADR-000-registre.md`) |

## Contribuer / Contributing

Les contributions sont bienvenues : nouvelles icônes, corrections, traductions. Lisez [CONTRIBUTING.md](CONTRIBUTING.md). Chaque commit doit être signé (`git commit -s`, DCO).

Failles de sécurité : ne pas ouvrir d'issue publique, voir [SECURITY.md](SECURITY.md).

## Soutenir / Sponsor

Iconif vit des offres Pro et Studio et du soutien de ses utilisateurs : page « Soutenir » du site.
