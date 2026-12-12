# ADR-016 — Le site passe d'Angular à Next.js

- Statut : accepté
- Date : 2026-12-12
- Remplace en partie : ADR-003 (Angular pour le site) ; rouvre l'option rejetée dans ADR-012

## Contexte
ADR-012 avait écarté une migration vers Next.js : Motion existe en JavaScript pur et le site Angular fonctionnait. Arona décide malgré tout de refaire le site en Next.js, au moment d'ajouter la collection Réel et sa molette de position. Ce choix rouvre explicitement l'option rejetée.

## Décision
- Nouveau site **Next.js (App Router, TypeScript, React)** dans `frontend-next/`, construit **à côté** du site Angular (`frontend/`), qui reste la référence et continue de tourner jusqu'à la parité.
- Migration **page par page**, en commençant par la fiche icône (collection Réel, molette de position). Bascule (port 4310) quand toutes les pages et le parcours de connexion sont repris ; `frontend/` est alors supprimé.
- On garde : l'API Spring Boot (inchangée), Keycloak avec `keycloak-js` côté navigateur (check-sso), l'identité Gemini (ADR-011, mêmes jetons CSS), Motion (version React `motion/react`) avec la même règle « mouvement seulement fonctionnel » et l'interrupteur « Animations » (ADR-012), les téléchargements toujours via `POST /api/exports` (ADR-004).
- Pas de Tailwind : feuilles CSS reprenant les jetons de `styles.css`, CSS Modules par composant.

## Options rejetées
- **Rester sur Angular (ADR-003, ADR-012)** : choix d'Arona de passer à Next.js.
- **Réécrire d'un coup et remplacer `frontend/`** : risque de régression ; la migration côte à côte permet de comparer page par page.
- **NextAuth à la place de keycloak-js** : ajoute une couche de session côté serveur sans besoin actuel ; à revoir si des pages doivent être rendues côté serveur pour un compte connecté.

## Conséquences
- Deux frontends pendant la migration : Angular sur 4310, Next.js sur 4311. Next.js relaie `/api/*` vers l'API (rewrites) : même origine, pas de CORS à ouvrir. Le client Keycloak accepte aussi les redirections vers 4311.
- La documentation (CLAUDE.md, DESIGN.md) mentionnera Next.js ; les tests Angular (vitest) seront repris côté Next.js.

## Fichiers concernés
`frontend-next/`, `deploy/keycloak/` (redirections), `CLAUDE.md`.

## Suivi (2026-12-12)
- Parité atteinte : accueil, catalogue, fiche icône (molette de position Réel), écrans, tarifs, Studio, compte ; tests des extraits repris en vitest (7/7) ; `next build` passe.
- Next.js prend le port 4310 ; le dossier Angular `frontend/` est supprimé. Le site reste dans `frontend-next/`.
