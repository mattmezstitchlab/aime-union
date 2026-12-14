# Recette mariage privée
Route /mariage : accès à /site/demonstration (12 sections fictives, aucune écriture).
Route /studio : authentification, création explicite du mariage, 12 sections vierges, membre propriétaire.
Aperçu /site/:slug : lecture propriétaire via JWT et RLS, médias privés authentifiés.
Pas d'ouverture de la publication, des RSVP ou du livre d'or sans configuration serveur explicitement auditée (UNION_PUBLIC_WEDDING_ENABLED et service-role). Ne pas activer en Preview.
Tests à effectuer : création, rechargement, édition identité/thème/blocs, médias, invités, tables, planning, budget, tâches, aperçu anonyme refusé, autre compte refusé. Puis publication et invitations sur environnement de recette distinct. Aucune affirmation de disponibilité publique avant validation.
