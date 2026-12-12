# ADR-028 — Les icônes 3D manquantes sont rendues sous Blender à partir de la 2D

- Statut : accepté
- Date : 2026-12-12
- Complète : ADR-002 et ADR-007 (3D générée par IA), ADR-013 (Blender pour la collection Réel)

## Contexte
Les collections Argile, Bloc, Satin et Verre devaient être générées sur Higgsfield. Il manquait 224 images (38 en Argile, 62 dans chacune des trois autres), soit environ 225 crédits, alors que le compte n'en avait plus que 0,32. Arona a demandé de les faire avec Blender, déjà installé et utilisé pour la collection Réel.

## Décision
- `icons/scripts/svg-blender.mjs` écrit, pour chaque icône 2D, un SVG dont les éléments portent leur rôle : `l` pour un trait, `d` pour un aplat du duotone, `p` pour un point plein.
- `icons/blender/extruder.py <collection> <slugs…>` importe ce SVG et le met en volume :
  - les traits deviennent des tubes à bouts ronds, en sarcelle ;
  - le dernier trait (le geste : flèche, coche, sourire) passe en terracotta ;
  - les aplats deviennent des plaques crème en retrait ;
  - les points deviennent des plots terracotta.
  Les couleurs sont celles des collections IA, donc la recoloration de l'ADR-006 fonctionne sans changement.
- Les collections se distinguent par l'épaisseur et la matière : Argile mate, Bloc épaisse, Satin vernie, Verre transparente.
- Le rendu se fait avec Cycles, en 1024 px sur fond transparent, avec une caméra trois-quarts fixe.
- `icons/scripts/publier-extrude.py` recadre chaque image puis écrit `dist/3d/<collection>/<slug>.png` et `.webp`. Un fichier marqueur `.blender` signale un rendu Blender. **Un rendu IA déjà publié n'est jamais remplacé.**
- On lance ensuite `node build.mjs`, qui met à jour `collections_3d`, puis on redémarre l'API.

## Options rejetées
- **Recharger Higgsfield (environ 225 crédits)** : rejeté pour l'instant ; cela reste possible plus tard pour remplacer une icône par une version IA.
- **Modéliser chaque icône à la main sous Blender** : rejeté, 64 objets × 4 collections, c'est trop long ; la 2D sert déjà de plan exact.
- **Remplacer aussi les 3D IA existantes** : rejeté, leur rendu est plus riche et les clients les ont déjà vues.

## Conséquences
- Toutes les icônes ont désormais les quatre collections 3D.
- Une nouvelle icône 2D a sa 3D sans aucun coût : il suffit de relancer `svg-blender.mjs`, `extruder.py` et `publier-extrude.py`.
- Le style des rendus Blender (tubes réguliers) est plus géométrique que celui des rendus IA ; les deux se côtoient dans une même collection.

## Fichiers concernés
`icons/scripts/svg-blender.mjs`, `icons/blender/extruder.py`, `icons/scripts/publier-extrude.py`, `icons/sources/blender/svg/`, `icons/sources/blender/extrude/`, `icons/dist/3d/`.
