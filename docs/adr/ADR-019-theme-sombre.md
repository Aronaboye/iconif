# ADR-019 — Deux thèmes : clair (Figma) et sombre (façon getdesign.md), avec interrupteur

- Statut : accepté
- Date : 2026-12-12
- Complète : ADR-017 (thème clair), ADR-018 (angles droits, valables dans les deux thèmes)

## Contexte
Arona aime l'interface du site getdesign.md (fond quasi noir, angles droits, filets fins, mono en majuscules, accent jaune-vert). Le catalogue getdesign n'a pas de fiche pour ce site ; le style est reconstruit d'après ses captures. Arona a choisi d'offrir les deux thèmes, au choix de l'utilisateur.

## Décision
- Interrupteur « Thème sombre » dans le pied du rail, sous « Animations ». Préférence dans `localStorage` (`atm-theme` = `clair` | `sombre`), appliquée avant l'affichage par le script de `layout.tsx` (`data-theme` sur `<html>`). Par défaut : clair.
- Sombre : toile `#0d0d0e`, panneaux `#141415`, filets `#2b2b2e`, encre `#f4f4f5` ; accent jaune-vert `#d6ff3a` (texte noir) pour l'action principale, l'état choisi et les étiquettes surlignées ; titres h1/h2 en capitales grasses (800) ; boutons secondaires encadrés d'un filet.
- Les aplats pastel (`.bloc`) gardent leurs jetons clairs dans le thème sombre (alias recalculés dans `.bloc`). Le ticket reste sur papier blanc. Le contenu (écran du GAB, icônes) ne change pas.

## Options rejetées
- **Remplacer le thème clair par le sombre** : Arona veut les deux.
- **Suivre `prefers-color-scheme` par défaut** : le thème clair reste la vitrine par défaut ; l'utilisateur choisit.

## Conséquences
- Toute couleur codée en dur dans un module CSS doit être vérifiée dans les deux thèmes (ex. touche « Valider » du pavé, papier du ticket).
- Nouvelles sections claires dans le thème sombre : leur donner la classe `.bloc <couleur>`.

## Fichiers concernés
`frontend-next/src/app/globals.css`, `src/app/layout.tsx`, `src/lib/theme.ts`, `src/components/Cadre.*`, `src/components/Recu.module.css`.
