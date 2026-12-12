# ADR-020 — Palette de marque en trois couleurs : lilas, lime, marine

- Statut : accepté ; lilas retiré par ADR-022 (lime et marine restent)
- Date : 2026-12-12
- Remplace : les sept aplats pastel et le magenta d'ADR-017

## Contexte
Arona trouve le noir et blanc trop simple et veut deux ou trois couleurs, pas plus, tirées des aplats de la direction Figma, pour donner de la visibilité au site.

## Décision
- **Lilas `#c5b0f4`**, la marque : fond du hero (thème clair), élément actif du rail, étiquettes surlignées, aplat de la demande Studio.
- **Lime `#dceeb1`** (et `#d6ff3a` dans le thème sombre), l'action : bouton promo, boutons sur fond marine, focus, accent du thème sombre, aplats Parcours et FAQ.
- **Marine `#1f1d3d`**, la confiance bancaire : fond des offres (tickets sur la page Tarifs et l'accueil), avec ses propres jetons (texte blanc, boutons lime).
- Le noir reste la couleur du texte et de l'action principale en thème clair.

## Options rejetées
- **Garder crème, rose, menthe, corail et magenta** : plus de trois couleurs, demande explicite d'Arona.
- **Magenta pour la promo** : quatrième couleur ; le lime remplit ce rôle.

## Conséquences
- Seules les classes `.bloc.lilas`, `.bloc.lime` et `.bloc.marine` existent. Toute nouvelle section colorée en utilise une.
- Une étiquette dans un aplat lilas passe sur fond blanc.

## Fichiers concernés
`frontend-next/src/app/globals.css`, `Cadre.module.css`, `Recu.module.css`, `app/tarifs/*`, `app/_accueil/*`.
