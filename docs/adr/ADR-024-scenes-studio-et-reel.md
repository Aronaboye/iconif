# ADR-024 — Scènes illustrées réservées au Studio ; Réel étendu aux billets et au code

- Statut : accepté
- Date : 2026-12-12
- Complète : ADR-004 (droits par offre), ADR-015 (collection Réel), ADR-021 (style illustration)

## Contexte
Quatre scènes dessinées à la main (`icons/scripts/illustration-essai.py`, v2 validée par Arona) étaient restées à l'état d'essai. Arona veut les publier comme une série premium réservée à l'offre Studio. La collection Réel n'avait que `carte-inserer` : la suite prévue était les billets et le code.

## Décision
- **Scènes** : les SVG de `icons/sources/illustration/<slug>.svg` sont copiés par `build.mjs` dans `dist/scenes/`. Les 4 premières : carte-inserer, billets-prendre, code-saisir, solde.
  - Un aperçu public de 320 px est servi en PNG (`GET /api/icones/{slug}/scene.png`).
  - Le SVG et le PNG jusqu'à 1024 px ne sortent que par l'export (`rendu: "scene"`), contrôlé par le droit `Offre.scenes`, qui n'est vrai que pour STUDIO.
  - Sur le site, la fiche de l'icône affiche un bloc « Scène illustrée · Studio », et la page Tarifs a une ligne pour les scènes.
- **Réel, billets et code** : nouvelles pièces dans `icons/blender/objets.py` (distributeur, liasse de billets neutres, clavier 3 × 4) et trois mises en scène par icône.
  - Les identifiants de mise sont ceux de la carte (`engagee`, `chevrons`, `fente-lumineuse`), pour ne changer ni les URL ni l'expression régulière de l'API.
  - Le site donne des libellés propres à chaque icône (`REEL_PAR_ICONE` dans `lib/api.ts`). Le choix du design de carte ne s'affiche que pour la carte ; les autres icônes sont rendues en design `sobre`.

## Options rejetées
- **Servir le SVG d'une scène en public** : rejeté, ce serait donner gratuitement la série premium.
- **Nouveaux identifiants de mise pour les billets et le code** : rejeté, il aurait fallu changer l'API, les URL et l'expression régulière pour un simple libellé.
- **Billets d'une devise réelle** : rejeté, pas de marque ni de monnaie réelle (ADR-013).

## Conséquences
- Une nouvelle scène = un SVG dans `sources/illustration/`, puis `node build.mjs`, puis l'ajout de son slug à `SCENES` dans `lib/api.ts`.
- Une nouvelle icône Réel = ses mises dans `scenes.py` et son entrée dans `REEL_PAR_ICONE`.

## Fichiers concernés
`icons/build.mjs`, `icons/blender/objets.py`, `icons/blender/scenes.py`, `backend/.../compte/Offre.java`, `backend/.../fichiers/Fichiers.java`, `backend/.../export/Exports.java`, `ExportTest.java`, `frontend-next/src/lib/api.ts`, `app/icones/[slug]/FicheIcone.tsx`, `fiche.module.css`, `app/tarifs/page.tsx`.
