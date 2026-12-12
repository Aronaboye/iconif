# ADR-033 — Iconif devient open source (open core)

- Statut : accepté
- Date : 2026-12-12

## Contexte
Iconif veut publier son code sur GitHub, attirer des contributeurs et des sponsors (ADR-032), sans donner ce que vendent les offres Pro et Studio.

## Décision
- **Open core** : le dépôt public contient le code (site, API, build, scripts Blender) et les icônes 2D, avec le rendu Illustration qui en dérive. Les rendus 3D et Réel, les scènes Studio, les sources de rendu et les fichiers générés par IA restent hors du dépôt, sur le serveur ; l'API garde le contrôle des droits (ADR-004).
- **Licence MIT** pour le code et les icônes 2D. Le nom et le logo « Iconif » ne sont pas couverts.
- **Contributions sous DCO** (`git commit -s`), vérifié par la CI.
- **Nouveau dépôt à historique neuf** : l'historique privé (rendus payants, document économique) n'est pas publié.
- `icons/dist/` n'est plus versionné ; le build tourne sans les scènes ni la 3D.
- GitHub : `main` protégée (pull request et relecture obligatoires, CI verte), secret scanning avec push protection, Dependabot, signalement privé des failles.

## Options rejetées
- **Tout ouvrir (3D comprise)** : rend les offres payantes sans objet.
- **AGPL** : protège peu ici (la valeur est dans les rendus fermés) et bloque l'adoption en banque.
- **CLA** : freine les contributions ; inutile avec la MIT, qui permet déjà de réutiliser les contributions.
- **Publier l'historique existant** : il contient les fichiers payants ; le nettoyer après coup est risqué.

## Conséquences
- Le dépôt privé de travail reste la source des rendus ; le public reçoit le code et la 2D.
- Le document économique n'est pas public.
- Les identifiants de démonstration sont publics : réservés au développement local (SECURITY.md).

## Fichiers
`LICENSE`, `README.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `.github/`, `icons/build.mjs`, `.gitignore`.
