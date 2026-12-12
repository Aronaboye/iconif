# ADR-021 — Style « illustration » : 48 icônes générées depuis la 2D, options appliquées par l'API

- Statut : accepté
- Date : 2026-12-12

## Contexte
Arona a validé les essais de style illustration (fond coloré, trait noir, ombre portée dure, hachures, éclats) et demande des options pour que l'utilisateur choisisse bordures, couleurs, etc.

## Décision
- Troisième rendu « Illustration » à côté de la 2D et de la 3D, sur la fiche d'une icône et dans le catalogue.
- Les 48 illustrations sont générées depuis les tracés 2D (`icons/src/illustration.mjs`) : le trait devient un tube coloré cerné de noir, l'aplat du duotone devient une surface claire hachurée. Toile 200 × 200.
- `node icons/build.mjs` écrit un fichier maître par icône (`icons/dist/illu/<slug>.svg`) avec des jetons (`__F__`, `__A__`, `__C__`, épaisseurs) et des sections retirables (`fond`, `cadre`, `ombre`, `decor`, `hach`).
- Options : couleurs (fond, forte, claire), 6 palettes, trait (fin, moyen, épais), fond (plein, plein avec bordure, sans fond), ombre portée, éclats et éclairs, hachures.
- L'API applique les options (`Illustration.java`, même règle que `rendreIllu` en JS) : `GET /api/icones/{slug}/illu.svg?f=&a=&c=&trait=&fond=&ombre=&decor=&hachures=` pour l'aperçu, et `POST /api/exports` avec `rendu: "illu"` et `illu: {…}` pour le téléchargement (ADR-012 : toujours par l'API).
- Droits : ceux de la 2D (`Offre.java` inchangé) : Libre en SVG et PNG, 12 icônes par export ; BMP, GIF et écrans complets en Pro.

## Options rejetées
- **Dessiner 48 scènes à la main** (comme les 4 essais v2 avec mains et billets) : trop long pour un premier jeu, et chaque option aurait dû être reportée scène par scène. Les scènes restent une piste pour une série « premium ».
- **Pré-générer toutes les combinaisons** : des milliers de fichiers ; le remplacement de jetons à la volée coûte presque rien.
- **Appliquer les options dans le navigateur** : l'export devrait de toute façon refaire le rendu côté API ; une seule implémentation (Java) sert l'aperçu et l'export.

## Conséquences
- Toute nouvelle icône 2D a automatiquement son illustration.
- Les deux implémentations du remplacement (JS pour les planches, Java pour l'API) doivent rester identiques : constantes `ECHELLE = 6`, `TUBE = 1.3`, épaisseurs 1,5 / 2,2 / 3,2.

## Fichiers concernés
`icons/src/illustration.mjs`, `icons/build.mjs`, `backend/.../export/Illustration.java`, `Exports.java`, `fichiers/Fichiers.java`, `frontend-next/src/lib/api.ts`, `components/Visuel.tsx`, `components/EcranGab.tsx`, `app/icones/[slug]/FicheIcone.tsx`, `app/icones/GrilleIcones.tsx`.
