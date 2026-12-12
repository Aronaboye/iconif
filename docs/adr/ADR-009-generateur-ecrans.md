# ADR-009 — Générateur d'écrans de GAB dans le navigateur

- Statut : accepté
- Date : 2026-12-11

## Contexte
Arona a partagé ses écrans réels BSIC (écrans numérotés PIC000…PIC212, touches de fonction sur les bords, version tactile GAB3, bandeau et filigrane de la banque). Une banque n'achète pas une icône isolée mais l'écran complet, numéroté, prêt à charger dans le logiciel du guichet.

## Décision
- 18 modèles d'écrans du parcours (accueil, langue, code, montants, attente, billets, ticket, fin, erreurs, maintenance), en français et en anglais, dans `frontend/src/app/core/ecrans.ts`.
- Disposition reprise des écrans réels : bandeau à la couleur de la banque, filigrane, « ATTENTION » / icône / message / question, 4 touches de fonction par côté alignées sur les touches physiques.
- Dessin sur canevas dans le navigateur (mêmes polices que le site, icônes 3D recolorées ou 2D), export PNG ou BMP 24 bits en 800 × 600 et 1024 × 768, nommé par numéro d'écran ; tout le parcours en ZIP (écrit sans dépendance).
- Export réservé aux offres Pro et Studio, vérifié par `/api/moi` avant chaque export.

## Options rejetées
- Rendu côté serveur (Java2D) : il faudrait embarquer les polices en TTF et dupliquer la mise en page ; reporté.
- Bibliothèque ZIP (JSZip) : 30 lignes suffisent en mode « stored ».

## Conséquences
- Le contrôle de l'offre se fait dans le navigateur : contournable par un utilisateur averti. À déplacer côté serveur (rendu Java2D ou signature) avant de vendre l'export d'écrans à grande échelle.
- Les numéros PIC suivent une configuration courante (NDC) ; chaque intégrateur peut les renuméroter. À rendre modifiable dans l'interface.
- Prochaine étape : la variante tactile (GAB3) avec pavé à l'écran, et le logo de la banque en image.

## Fichiers concernés
`frontend/src/app/core/ecrans.ts`, `frontend/src/app/pages/ecrans.ts`, `frontend/src/app/app.routes.ts`
