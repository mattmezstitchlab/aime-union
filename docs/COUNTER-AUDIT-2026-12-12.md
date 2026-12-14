# Contre-audit UNION — 12 décembre 2026

Basé sur le résumé Arena communiqué par le fondateur (69,1/100) et la lecture du commit 5861a12. Le rapport intégral Arena local n'est pas inclus.

## P0 — blocages de mise en production
- 0001 : guests référence guest_tables avant sa création ; la boucle RLS utilise user_id sur provider_missions, documents, wedding_messages qui n'ont pas cette colonne.
- 0003 : la boucle RLS utilise user_id sur organizations, workspaces, projects et agenda_entries ; les clés sont différentes. Les policies doivent suivre le propriétaire réel et les relations autorisées.
- 0002 : les conditions visibility ... OR membership peuvent ouvrir les documents/messages à un compte extérieur. Vérifier aussi les politiques héritées et les grants Data API. Ne pas élargir les accès pour faire passer les tests.
- 0001 : les inserts publics directs doivent être évalués vis-à-vis du passage obligatoire par les API (RSVP et livre d'or). Les politiques d'accès aux invitations et aux publications exigent une revue complète.
- Ne pas réécrire silencieusement l'historique déjà appliqué. Inventorier l'état réel du schéma et des migrations avant de définir une stratégie de baseline et de migration de correction.
- Booking : calendrier privé uniquement, aucun verrou transactionnel, aucune réservation client.

## Contrôle reproductible
Workflow séparé union-db-audit.yml : PostgreSQL 16 jetable, shim minimal auth.uid(), exécution SQL réelle en arrêt sur erreur ; tests d'isolation anonymes, compte extérieur et propriétaire avec fixtures synthétiques. Le premier échec est attendu tant que le SQL historique n'est pas corrigé. Il ne valide pas Auth, PostgREST, Storage, service_role ni les permissions de l'environnement hébergé. Un test local Supabase complet et un test avec comptes distincts restent requis.

## Accessibilité
Token muted assombri ; lien d'évitement sur accueil, pages Univers/Métiers et registre. Ce n'est pas un audit WCAG complet. Les alt pertinents et les tests navigateur restent à traiter.

## Nuance
MySpaces.tsx lit déjà univers et creer au montage et présélectionne le formulaire hors mode compact. Un test navigateur avec connexion et redirection reste nécessaire. Les univers preview restent des configurations de vitrine/atelier : aucune capacité transactionnelle ne doit être déduite des labels.

## Gates
1. Base neuve et isolation réelle, puis vérification séparée de la migration d'une base existante.
2. Réservation atomique à deux prestataires, conflits, annulations, permissions et agenda commun.
3. Catalogue versionné, test de changement avec héritage et overrides utilisateur.
Aucune opération sur la base de production ni activation des transactions réelles.
