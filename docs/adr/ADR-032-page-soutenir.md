# ADR-032 — Page « Soutenir » (sponsors) sur le modèle de Lucide

- Statut : accepté
- Date : 2026-12-12
- S'appuie sur : ADR-005 (paiement Wave et Orange Money posé par l'équipe)

## Contexte
Lucide finance sa bibliothèque par une page Sponsor : montant mensuel ou ponctuel, paliers à avantages, bloc partenaire, règle « les sponsors n'achètent pas l'acceptation d'une icône », liste des sponsors. Iconif veut la même source de revenus, à côté des offres Pro et Studio.

## Décision
- Page `/soutenir` : chiffres réels du catalogue (aucun chiffre inventé), choix « Chaque mois » ou « Une fois », montants en FCFA (2 000, 5 000, 25 000, 100 000, 250 000) et montant libre, panneau « Vos avantages », 5 paliers (Soutien, Ami, Bronze, Or, Platine), bloc « Partenaire ? » renvoyant au formulaire Studio, liste des sponsors (vide au départ).
- **Pas de paiement en ligne** (ADR-005) : le choix Wave ou Orange Money ouvre un court formulaire envoyé à `POST /api/demandes` ; l'équipe répond avec le lien de paiement, puis ajoute le sponsor dans `lib/soutien.ts` (`SPONSORS`) et pose à la main les avantages (offre Pro des paliers Or et Platine).
- Règle affichée : un sponsor n'achète ni l'ajout ni le dessin d'une icône ; aucune marque réelle sur les icônes.
- Lien « Soutenir » dans le rail et dans la barre du haut.

## Options rejetées
- **Paiement en ligne intégré (agrégateur, carte)** : rejeté par ADR-005 ; à rouvrir par un nouvel ADR.
- **Nouvelle table `soutien`** : la table `demande_studio` suffit tant que le volume est faible ; le texte de la demande porte montant, rythme, palier et moyen.
- **Afficher des chiffres d'audience** (téléchargements, sponsors) : pas de mesure fiable aujourd'hui ; on n'affiche que ce que le catalogue sait.

## Conséquences
- Les demandes de soutien arrivent dans la liste d'administration des demandes Studio, préfixées « Soutien : ».
- Paliers et avantages : `frontend-next/src/lib/soutien.ts` (testé).

## Fichiers
`frontend-next/src/app/soutenir/*`, `frontend-next/src/lib/soutien.ts`, `frontend-next/src/components/Cadre.tsx`.
