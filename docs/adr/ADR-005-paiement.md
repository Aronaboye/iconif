# ADR-005 — Encaissement : Wave et Orange Money en direct, activation par l'équipe au lancement

- Statut : accepté
- Date : 2026-12-11

## Contexte
Décision d'Arona du 2026-09-11 pour tous ses projets : Wave et Orange Money en direct, pas d'agrégateur. L'API Wave n'a pas de bac à sable.

## Décision
Au lancement, l'équipe pose l'offre d'un e-mail après réception du paiement (`PUT /api/admin/abonnements`). Le paiement en ligne avec webhook viendra ensuite. Studio : facture et virement.

## Options rejetées
- PayDunya ou un autre agrégateur : écarté par la décision du 2026-09-11.

## Conséquences
- Pas de paiement par carte pour l'instant (question ouverte pour les designers hors UEMOA).

## Fichiers concernés
`backend/src/main/java/sn/atmstudio/compte/Comptes.java`
