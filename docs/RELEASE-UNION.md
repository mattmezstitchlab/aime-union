# Passage d'UNION en production

Une URL publique cible : aime-union.pages.dev. La branche main reste en démonstration tant que la recette n'est pas validée. La branche union-auth-preview reste un environnement de validation, pas le produit final.

Avant ouverture :
- Compilation TypeScript/Vite et tests locaux réussis en CI.
- Déploiement Cloudflare Pages du même commit et vérification des variables au build et à l'exécution.
- Connexion réelle avec le compte existant ; création et rechargement d'un mariage, édition, invités, tables, planning, budget, aperçu privé, espaces professionnels.
- Vérification d'isolation entre deux comptes de test et refus des accès anonymes aux données privées.
- Vérification des opérations de publication et RSVP sur une interface publique séparée des données privées ; aucune ouverture globale des tables et aucun service role côté client.
- Validation de la collaboration et des invitations avant de les annoncer comme opérationnelles.

L'ouverture des inscriptions et la publication publique sont des décisions distinctes de la mise en ligne du logiciel connecté. Ne pas connecter une ancienne version de main à la base de recette. Ne pas activer UNION_PUBLIC_WEDDING_ENABLED avant audit. Aucun déploiement depuis cette CI, aucun secret requis.

## Checkpoint 13 décembre 2026
Voir `UNION-RELEASE-CHECKPOINT.md` pour les preuves et blocages. La recette Chromium a échoué avant toute exécution de scénario (Ubuntu 26.04 non supporté par Playwright 1.58.2); runner fixé à Ubuntu 24.04. Aucune fusion ni activation hébergée.
