# ADR-029 — Les favoris sont enregistrés dans le compte

- Statut : accepté
- Date : 2026-12-12
- Complète : ADR-025 (favoris gardés dans le navigateur)

## Contexte
Les favoris vivaient seulement dans le `localStorage`. Ils ne suivaient pas l'utilisateur d'un appareil à l'autre.

## Décision
- **Table `favori`** `(email, slug, ajoute_le)` (changeset `0005-favoris.sql`), avec une clé sur `(email, slug)` et une suppression en cascade avec l'icône.
- **API** `/api/favoris` (connexion obligatoire) :
  - `GET` pour la liste ;
  - `PUT` et `DELETE /{slug}` ;
  - `POST /fusion { slugs }`, qui ajoute la liste du navigateur au compte et renvoie la liste complète.
- **Site** :
  - sans compte, la liste reste dans le navigateur, et rien n'en sort ;
  - à la connexion, `useSynchroFavoris` (monté dans `Cadre`) fusionne la liste locale avec celle du compte ;
  - ensuite, chaque ajout ou retrait est appliqué tout de suite en local, puis envoyé à l'API, dont la réponse fait foi.
- Les favoris restent gratuits pour toutes les offres.

## Options rejetées
- **Favoris seulement dans le compte** : rejeté, un visiteur sans compte doit pouvoir en mettre de côté.
- **Remplacer la liste locale par celle du compte, sans fusion** : rejeté, on perdrait les choix faits avant la connexion.
- **Stocker les favoris dans Keycloak (attributs utilisateur)** : rejeté, ce sont des données métier, qui vont en base (ADR-003).

## Fichiers concernés
`backend/src/main/resources/db/changelog/0005-favoris.sql`, `backend/.../favori/Favoris.java`, `frontend-next/src/lib/favoris.ts`, `components/Cadre.tsx`.
