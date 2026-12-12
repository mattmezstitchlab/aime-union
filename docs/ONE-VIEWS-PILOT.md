# Représentations locales — Preview uniquement
Les références one-view:id@version sont des préférences d’espace, pas des permissions, pas une installation de code ONE.
Le serveur vérifie propriétaire, confirmation explicite, version locale et contrat public. Écriture optimiste sur instruments JSONB, sans modifier les instruments natifs. Retirer une vue ne supprime aucune fiche.
Agenda, Calendrier et Timeline lisent les mêmes agenda_entries dans UNION ; aucun événement n'est transmis à ONE. Les vues se mettent à jour après relecture de la source, pas de synchronisation temps réel inter-onglets.
Licence ONE AIME-Demo : aucune installation du moteur ou licence commerciale. Les réglages de l’essai ONE ne sont pas importés. La délégation de données et le véritable moteur partagé restent hors périmètre.
Test : node scripts/test-one-views.mjs ; puis recette navigateur avec espace propriétaire, création de rendez-vous, retour Studio, activation, rechargement, retrait et vérification de conservation.
