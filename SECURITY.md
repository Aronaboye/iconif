# Sécurité

## Signaler une faille
**N'ouvrez pas d'issue publique.** Utilisez le signalement privé de GitHub : onglet *Security* → *Report a vulnerability*.

Indiquez la version ou le commit, les étapes pour reproduire et l'impact. Nous accusons réception sous 7 jours et vous tenons informé jusqu'à la correction. Merci de ne rien divulguer avant la publication du correctif.

## Périmètre
- L'API (`backend/`) : authentification, contrôle des droits d'export par offre, téléchargements.
- Le site (`frontend-next/`).
- La configuration fournie (`docker-compose.yml`, `deploy/`).

Hors périmètre : les identifiants de démonstration (`admin/admin`, comptes `@atmstudio.local`), connus et réservés au développement local.

## Bonnes pratiques pour les déploiements
- Ne jamais réutiliser `docker-compose.yml` ni l'export du realm Keycloak tels quels en production : changez tous les mots de passe et supprimez les comptes de démonstration.
- Secrets par variables d'environnement uniquement, jamais commités.
