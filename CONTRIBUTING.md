# Contribuer à Iconif

Merci de votre aide ! *English contributions are welcome too.*

## Avant de commencer
- Une **nouvelle icône** ou un gros changement : ouvrez d'abord une issue (modèle « Demande d'icône ») pour en discuter.
- Une correction simple : ouvrez directement une pull request.
- Lisez les décisions dans `docs/adr/` (seules celles au statut « accepté » s'appliquent) et `DESIGN.md` pour toute interface.

## Signer ses commits (DCO)
Chaque commit doit porter la ligne `Signed-off-by: Nom <email>`, ajoutée par :

```bash
git commit -s -m "Ajoute l'icône virement-programme"
```

Elle atteste que vous avez le droit de proposer ce travail sous la licence du projet ([Developer Certificate of Origin](https://developercertificate.org/)). La CI refuse les commits sans signature. Pour signer après coup : `git rebase --signoff main`.

## Dessiner une icône 2D
1. Ajoutez l'icône dans `icons/src/liste.mjs` (famille, nom, consigne) et son dessin dans `icons/src/icones2d.mjs`.
2. Règles de dessin :
   - grille 24 × 24, marge de 2, traits en `currentColor`, bouts et angles arrondis ;
   - le geste principal est le **dernier trait** (il prend la couleur d'accent) ;
   - **aucune marque réelle** (banque, opérateur, réseau de carte), aucun logo, **aucune devise réelle** (pas de €, $, F CFA dessinés) ;
   - lisible à 24 px dans les 12 styles.
3. Ajoutez ses **mots-clés** FR et EN dans `icons/src/mots-cles.mjs` : le build échoue sans eux.
4. Lancez `cd icons && node build.mjs` et vérifiez le rendu dans le site (`npm run dev`).
5. Commitez la source **et** les fichiers générés suivis par Git (`backend/.../0002-catalogue.sql`, `docs/liste-icones.md`). Ne modifiez jamais ces fichiers à la main ; `icons/dist/` n'est pas versionné.

## Code
- Site : `cd frontend-next && npx tsc --noEmit && npm run lint && npm test`.
- API : `cd backend && ./mvnw test` (après `node icons/build.mjs`).
- Une décision technique nouvelle s'accompagne d'un ADR court (`docs/adr/ADR-0XX-titre.md`) et d'une ligne dans le registre. On ne réécrit pas un ADR : on en crée un qui le remplace.
- Interface : angles droits, pas d'ombres, couleurs de la marque (voir `DESIGN.md`).

## Pull requests
- Une pull request = un sujet. Décrivez le pourquoi, ajoutez une capture pour toute icône ou interface.
- La CI doit passer (build des icônes, typage, lint, tests, DCO).
- Une relecture d'un mainteneur est obligatoire avant fusion.

## Ce que nous n'acceptons pas
- Les icônes de marques réelles ou demandées en échange d'un soutien financier : un sponsor n'achète ni l'ajout ni le dessin d'une icône.
- Les fichiers 3D, rendus ou générés par IA : ils ne font pas partie du dépôt public.

En participant, vous acceptez le [code de conduite](CODE_OF_CONDUCT.md).
