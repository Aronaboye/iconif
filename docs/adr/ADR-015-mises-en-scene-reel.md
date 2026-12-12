# ADR-015 — Collection « Réel » : mises en scène avec flèches, trois vues, molette de position

- Statut : accepté
- Date : 2026-12-12
- Remplace en partie : ADR-013 (« pas de flèches »), ADR-014 (pré-sélection design × position)

## Contexte
Arona a montré un écran de GAB où la carte est accompagnée de deux flèches qui donnent le sens d'insertion : par « variantes », il entendait des **mises en scène** différentes de la même consigne, pas seulement des angles ou des dessins de carte. Six mises en scène ont été rendues, chacune sous trois vues ; il les garde toutes et veut, sur le site, changer d'image et choisir la position avec un bouton qu'on clique ou qu'on fait tourner.

## Décision
- **6 mises en scène** (`scenes.MISES`) : carte engagée, deux flèches, chevrons, trajectoire (copies translucides), fente lumineuse (halo), flèche courbe. Les flèches et chevrons sont **autorisés**, dans le vert du voyant du lecteur.
- **3 vues par mise en scène** (`scenes.VUES`) : de face, trois-quarts gauche, trois-quarts droite, réglées par mise en scène pour que le signe reste lisible (vue plongeante pour les flèches à plat, vue de biais pour l'arc).
- **Variante = `<mise>--<vue>--<design>`** ; pré-rendu : 6 × 3 × 4 designs (sobre, guilloché, bicolore, transparente) = 72 images par icône. Les autres designs restent sur demande (offre Studio). Défaut : `engagee--gauche--sobre`.
- Les positions plongée, profil et fente verticale de l'ADR-014 sortent du site ; elles restent possibles par `rendre.py --pose=` pour une commande Studio.
- Site : choix de la mise en scène par vignettes, **molette de position** (clic, glisser, molette de la souris, flèches du clavier ; rôle ARIA `slider`).

## Options rejetées
- **Garder seulement des angles et des designs (ADR-014)** : ne montre pas l'action à faire ; c'était un malentendu sur « variantes ».
- **Flèches en couleur de la banque** : la collection Réel n'est pas recolorée (ADR-013) ; le vert reprend le voyant, déjà présent dans l'objet.

## Conséquences
- `Fichiers.VARIANTE_REEL` passe à `mise--vue--design` ; `scripts/publier-reel.py` lit `sources/blender/mises/`.
- Rendus : `blender -b -P blender/rendre.py -- <slug> --mise=<mise> --vue=<vue> --carte=<design>`.
- Revue : `scripts/planche-reel.py` produit aussi `<slug>--mises.png` et `<slug>--mises-vues.png`.

## Fichiers concernés
`icons/blender/commun.py` (flèche, chevron, tube courbe, pointe, fantôme), `icons/blender/scenes.py`, `icons/blender/rendre.py`, `icons/scripts/publier-reel.py`, `icons/scripts/planche-reel.py`, `backend/.../fichiers/Fichiers.java`, `backend/.../export/Exports.java`.
