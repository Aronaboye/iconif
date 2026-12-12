# ADR-022 — Positionnement finance, lilas retiré, interrupteurs arrondis

- Statut : accepté
- Date : 2026-12-12
- Remplace : le lilas d'ADR-020 ; ADR-018 en partie (exception pour les interrupteurs)

## Contexte
Arona n'aime pas le mauve (lilas) et veut des interrupteurs arrondis. Les icônes ne sont pas seulement pour les guichets : ATM Studio se place sur toute la finance (banque, applications bancaires et mobiles, mobile money, bourse).

## Décision
- **Couleurs** : le lilas disparaît. Le lime devient la couleur de marque : élément actif du rail, étiquettes, aplats, halo de la molette. La marine reste pour les offres. Le hero de l'accueil est sur fond blanc.
- **Interrupteurs** (Animations, Thème sombre) : piste en pilule, curseur rond. C'est la seule exception aux angles droits d'ADR-018.
- **Discours** : « Les icônes de la finance ». Les canaux cités sont l'application mobile, la banque en ligne, le mobile money et le guichet. Le Studio s'adresse aux banques, fintechs, opérateurs de mobile money et intégrateurs. Les formats sont présentés par canal : SVG pour les applications, PNG pour le web, BMP et GIF pour les guichets.
- Le générateur « Écrans de guichet » garde son nom : c'est un outil propre aux GAB.

## Options rejetées
- **Annoncer la bourse comme couverte** : le catalogue n'a pas encore d'icônes de bourse. On en parle comme d'un produit dessiné sur demande (Studio) jusqu'à ce qu'une famille existe.
- **Renommer la marque « ATM Studio »** : hors de cette décision, à trancher par Arona.

## Conséquences
- Tout nouveau texte parle de finance et de canaux, et pas seulement du GAB.
- Prochaine étape logique : des familles d'icônes pour l'application bancaire et la bourse (`icons/src/liste.mjs`).
