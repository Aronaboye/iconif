# ADR-007 — Quatre collections 3D, douze styles 2D, typographie Cabinet Grotesk + General Sans

- Statut : accepté ; typographie remplacée par ADR-011 (2026-12-12)
- Date : 2026-12-11

## Contexte
Arona veut offrir plusieurs types d'icônes (« plus professionnels, encore plus professionnels, plus gras, plusieurs formes ») en 3D comme en 2D, et une typographie propre au site. Le crédit ElevenLabs est épuisé.

## Décision
- **3D : quatre collections**, mêmes sujets et même palette (vert canard, terracotta, crème, or) : Argile (référence), Bloc (gras, gonflé), Satin (net, précis), Verre (verre teinté et métal, premium). Fichiers `icons/dist/3d/<collection>/<slug>.{png,webp}`, colonne `icone.collections_3d`, API `/api/icones/{slug}/3d/{collection}.webp|png`, export `collection`.
- **Génération sur Higgsfield** (gpt_image_2_6, 1k, fond transparent natif, 1 crédit l'image), références = trois icônes Argile validées. Prompts dans `icons/src/prompts3d.mjs` (`COLLECTIONS3D`), images brutes dans `icons/sources/hf/<collection>-<slug>.png`, mise au carré par `scripts/normaliser-hf.py`.
- **2D : douze styles** = 2 formes (arrondi, net) × 5 graisses (fin 1,25 · léger 1,5 · régulier 2 · gras 2,5 · noir 3) + duotone par forme. Identifiant `<forme>-<graisse>`.
- **Typographie** : Cabinet Grotesk 800 pour les titres, General Sans pour le texte (Fontshare, licence FFL : usage commercial et web).

## Options rejetées
- Une seule collection 3D recolorable : ne répond pas à la demande de « types » différents.
- Collections dans d'autres palettes : casseraient la recoloration (ADR-006).
- Inter seule : jugée trop neutre (« que ça ne ressemble pas à l'IA »).

## Conséquences
- Avant lancement : héberger les polices sur le serveur du site au lieu du CDN Fontshare.
- Coût de complétion : 22 icônes Argile + 46 × 3 collections = 160 images, environ 160 crédits Higgsfield.
- Les anciens identifiants 2D (`leger`, `regulier`, `plein`, `duotone`) n'existent plus.

## Fichiers concernés
`icons/src/icones2d.mjs`, `icons/src/prompts3d.mjs`, `icons/scripts/normaliser-hf.py`, `icons/build.mjs`, `backend/.../fichiers/Fichiers.java`, `backend/.../export/Exports.java`, `backend/.../0004-collections-3d.sql`, `frontend/src/app/core/api.ts`, `frontend/src/index.html`
