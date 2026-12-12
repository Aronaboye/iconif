# icons/ — source des icônes Iconif

> Dépôt public : seule la 2D est versionnée. `sources/` (rendus 3D, Réel, scènes Studio) et `dist/` (généré) ne sont pas dans le dépôt (ADR-033) ; les scripts 3D restent à titre de référence.

- `src/liste.mjs` : les 64 icônes (famille, nom, consigne affichée sur le GAB, priorité).
- `src/icones2d.mjs` : dessin 2D, grille 24, trait + couche duotone. Styles : léger 1,5 · régulier 2 · plein soleil 2,5 · duotone.
- `src/prompts3d.mjs` : prompt de style commun et sujet de chaque icône 3D (ElevenLabs, gpt-image-2.5-sunburst, 3 références).
- `src/choix-3d.json` : variante retenue par icône ; `sources/3d/<slug>/v1..v4.png` : les 4 variantes générées.
- `scripts/recuperer-3d.py` : télécharge les variantes depuis une réponse ElevenLabs sauvegardée.
- `scripts/detourer-3d.py` : fond transparent + recadrage → `dist/3d/<slug>.png` (1024) et `.webp` (512).
- `node build.mjs` : `dist/2d/<style>/<slug>.svg`, `dist/catalogue.json`, `../docs/liste-icones.md`, `../backend/.../0002-catalogue.sql`.

Ajouter une icône : l'écrire dans `liste.mjs` et `icones2d.mjs`, lancer `node build.mjs`. Pour la 3D : générer avec `prompt(slug)`, télécharger, choisir dans `choix-3d.json`, détourer, relancer `node build.mjs`.

## Collections 3D (ADR-007)
`dist/3d/<argile|bloc|satin|verre>/<slug>.{png,webp}`. Nouvelles images : les générer sur Higgsfield avec `COLLECTIONS3D[collection] + sujet + FIN` (`src/prompts3d.mjs`) et les trois références Argile, les déposer en `sources/hf/<collection>-<slug>.png`, puis `python -I scripts/normaliser-hf.py` et `node build.mjs`.
