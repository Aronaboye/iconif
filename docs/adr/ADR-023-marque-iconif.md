# ADR-023 — Nouvelle marque « Iconif » et nouveau logo ; famille Bourse

- Statut : accepté
- Date : 2026-12-12
- Complète : ADR-022 (positionnement finance)

## Contexte
« ATM » (guichet automatique) contredit le positionnement sur toute la finance. Arona a choisi le nom **Iconif**, pour « icônes finance », et un logo « symbole + nom ». Le site parle de bourse : il faut des icônes de bourse.

## Décision
- **Nom visible** : Iconif. Il remplace « ATM Studio » sur le site, les tickets, les titres d'onglet, les noms des fichiers exportés (`iconif-…zip`, `iconif` par défaut), la page de connexion Keycloak et le nom affiché du realm.
- **Logo** : carré noir à angles droits contenant une grille de quatre cases (la bibliothèque d'icônes). La case en haut à droite est lime avec une flèche qui monte (la finance). Le nom « Iconif » est en Inter 500. Le symbole sert aussi de favicon. Fichiers : `components/Logo.tsx` (`Logo`, `Symbole`), `public/favicon.svg` et le favicon du thème Keycloak.
- **Identifiants techniques inchangés** : paquet Java `sn.atmstudio`, realm et client Keycloak `atm-studio`, dossier du dépôt, clés `localStorage`. Les renommer casserait les comptes et les déploiements, et l'utilisateur ne les voit pas.
- **Famille « Bourse et investissement »** (8 icônes 2D, donc 8 illustrations) : marché en hausse, marché en baisse, cours de l'action, ordre d'achat, ordre de vente, portefeuille de titres, dividende, alerte de cours. Le catalogue passe à 56 icônes. La 3D de ces icônes est à générer.

## Options rejetées
- **Cauri Studio, Pictofi, Sigle, Monnaie Studio** : propositions non retenues ; Arona voulait d'abord son prénom, puis a choisi Iconif.
- **Logo « A » dont la barre est une courbe** : illisible en petit. **A plein et case lime** : trop proche d'une simple lettre.

## Conséquences
- Disponibilité du nom et du domaine non vérifiée : à contrôler avant le lancement public.
- Tout nouveau texte dit « Iconif ».
