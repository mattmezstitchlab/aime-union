-- =====================================================================
-- UNION — migration 0005 : adresse canonique d’identité
--
-- La colonne `email` est la seule adresse de référence d’une identité.
-- Elle est écrite par le serveur à partir du compte authentifié
-- (JWT Supabase) et n’est jamais saisie par l’utilisateur.
-- Elle permet de vérifier côté serveur qu’une invitation est bien
-- adressée au compte connecté.
-- =====================================================================

alter table public.identities add column if not exists email text;

create index if not exists idx_identities_email on public.identities(email);

-- Rappel : aucune invitation n’est révoquée ici. Une invitation en attente
-- peut concerner une personne qui ne s’est pas encore inscrite ; sa
-- vérification se fait côté serveur, au moment de l’acceptation
-- (comparaison entre `space_invitations.email` et l’adresse du compte
-- authentifié).
