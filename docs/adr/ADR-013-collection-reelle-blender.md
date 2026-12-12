# ADR-013 — Collection « Réel » : rendu 3D photoréaliste sous Blender

- Statut : accepté ; « pas de flèches » remplacé par ADR-015 (2026-12-12)
- Date : 2026-12-12
- Complète : ADR-007 (cinquième collection 3D)

## Contexte
Arona a montré l'écran d'accueil d'un vrai GAB : une carte bancaire photoréaliste, gris argent, qui entre dans une fente en métal. Il juge ce rendu plus professionnel que nos collections illustrées (argile, bloc, satin, verre). Les crédits de génération sont épuisés (Higgsfield 0,32 crédit, ElevenLabs sans solde lisible). Parmi les solutions proposées (ElevenLabs, Figma, Hugging Face, Blender), il a choisi Blender.

## Décision
- **Cinquième collection `reel`**, rendue sous **Blender 5.3** (licence GPL, gratuit) par scripts Python (`bpy`), sans IA : `icons/blender/`.
- **Vrais objets modélisés une fois et réutilisés** : façade de guichet en métal brossé, fente à carte avec voyant, carte bancaire générique (puce EMV, chiffres en relief factices), distributeur de billets, pavé numérique, imprimante de tickets, téléphone. Chaque icône est une composition de ces objets (`scenes.py`).
- **Direction artistique** : palette neutre (argent, graphite, noir satiné) comme les écrans réels ; la couleur de la banque reste dans l'écran, pas dans l'objet. Aucune flèche ni pictogramme : le geste (carte à moitié insérée, billets qui dépassent) porte la consigne. Aucune marque réelle (ni Visa, ni Mastercard, ni numéro de carte valide).
- **Rendu** : Cycles sur processeur (le poste n'a qu'un Radeon intégré), 1024 px, débruitage, fond transparent avec ombre de contact conservée (attrape-ombre), caméra et éclairage studio identiques pour toutes les icônes. Sortie `icons/dist/3d/reel/<slug>.png` puis `.webp`, comme les autres collections.
- **Démarche** : trois icônes de test (insérer la carte, prendre les billets, saisir le code) validées par Arona avant de modéliser le reste.

## Options rejetées
- **Génération IA (ElevenLabs, Higgsfield, Figma)** : crédits épuisés ou payants à chaque reprise, et cohérence d'une icône à l'autre jamais garantie.
- **Hugging Face gratuit (FLUX)** : quota de quelques minutes par jour, rendu moins régulier.
- **3D générée par code en SVG (ADR-001)** : rejetée car trop plate et « dessinée ». La différence ici : vrai moteur de rendu physique (matières, lumière, ombres), pas de dessin vectoriel.

## Conséquences
- Blender devient un outil de fabrication des icônes (pas une dépendance du site ni de l'API).
- La recoloration par remplacement de teintes (ADR-006) ne s'applique pas à cette collection neutre ; une variante « carte à la couleur de la banque » pourra être rendue directement par Blender (matière paramétrée) si le besoin se confirme.
- Animation possible ensuite (carte qui entre, billets qui sortent) : rendu d'une séquence puis GIF, base de la piste « icônes animées » (offre Pro, ADR à venir).
- À l'intégration : ajouter `reel` à `COLLECTIONS` dans `icons/build.mjs`, `Fichiers.java`, le motif de `Exports.java` et le type `Collection` du front.

## Fichiers concernés
`icons/blender/*.py`, `icons/dist/3d/reel/`, `icons/build.mjs`, `backend/src/main/java/sn/atmstudio/fichiers/Fichiers.java`, `backend/src/main/java/sn/atmstudio/export/Exports.java`, `frontend/src/app/core/api.ts`
