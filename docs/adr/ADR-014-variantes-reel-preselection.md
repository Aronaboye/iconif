# ADR-014 — Collection « Réel » : designs de carte, positions, pré-rendu d'une sélection

- Statut : accepté ; pré-sélection design × position remplacée par ADR-015 (2026-12-12)
- Date : 2026-12-12
- Complète : ADR-013

## Contexte
Une seule vue par icône ne suffit pas : les banques veulent choisir l'angle de l'objet et le dessin de la carte. Les variantes de couleur (argent, noir, or…) ont été écartées par Arona : ce sont des **dessins** différents qui sont attendus, pas des couleurs. Avec 7 designs × 6 positions × 48 icônes, tout pré-rendre ferait environ 2 000 images (≈ 45 s de rendu chacune, en CPU).

## Décision
- **7 designs de carte**, même palette neutre graphite et argent, motifs procéduraux Blender (`commun.carte_motif`, `objets.DESIGNS`) : sobre, guilloché, ondes, bicolore, losanges, transparente, verticale.
- **6 positions** (`rendre.py`, `POSES`) : trois-quarts gauche, trois-quarts droite, de face, plongée, profil, fente verticale (tout l'ensemble pivote de 90°, outils de découpe compris).
- **Pré-rendu d'une sélection** : 4 designs (sobre, guilloché, bicolore, transparente) × 3 positions (trois-quarts gauche, de face, fente verticale) = 12 images par icône. `scripts/publier-reel.py` les publie dans `dist/3d/reel/<slug>/<design>--<position>.(png|webp)` ; la variante par défaut (sobre, trois-quarts gauche) est aussi en `dist/3d/reel/<slug>.(png|webp)`.
- **Le reste à la demande, offre Studio** : rendu par l'équipe avec `rendre.py`. Le site affiche ces choix comme « sur demande » ; l'export d'une variante absente répond par une erreur d'offre qui renvoie vers Studio.
- La collection `reel` garde ses matières d'origine : pas de recoloration (ni navigateur ni API).

## Options rejetées
- **Variantes de couleur de la carte** : refusées, les designs doivent différer par le dessin.
- **Tout pré-rendre (≈ 2 000 images)** : trop long à produire et à stocker pour des variantes rarement demandées.
- **Rendu Blender à la volée sur le serveur** : demande Blender et beaucoup de CPU côté API ; à reconsidérer si les commandes Studio deviennent fréquentes.

## Conséquences
- API : `Fichiers.VARIANTE_REEL`, route `GET /api/icones/{slug}/3d/reel/{design}--{position}.webp`, champ `variante` dans `POST /api/exports`.
- Site : sélecteurs « Design de la carte » et « Position » sur la fiche icône quand la collection Réel est choisie (`DESIGNS_REEL`, `POSES_REEL` dans `api.ts`, champ `pre`).
- Revue visuelle : `scripts/planche-reel.py` pose chaque rendu sur un écran de guichet 800 × 600.
- Les designs concernent les icônes où une carte apparaît ; les autres icônes « Réel » n'auront que les positions.

## Fichiers concernés
`icons/blender/commun.py`, `icons/blender/objets.py`, `icons/blender/rendre.py`, `icons/scripts/publier-reel.py`, `icons/scripts/planche-reel.py`, `icons/build.mjs`, `backend/.../fichiers/Fichiers.java`, `backend/.../export/Exports.java`, `frontend/src/app/core/api.ts`, `frontend/src/app/shared/visuel.ts`, `frontend/src/app/shared/ecran-gab.ts`, `frontend/src/app/pages/icone.ts`.
