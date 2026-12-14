-- Additive reconciliation candidate, disposable database only.
-- No SECURITY DEFINER and no client-accessible grant, invitation or relation.
-- Actor ID + confirmed email must come from the verified server Auth session,
-- never from browser input. The private schema is not a PostgREST endpoint.
CREATE SCHEMA union_collab_candidate;
REVOKE ALL ON SCHEMA union_collab_candidate FROM PUBLIC,anon,authenticated;
CREATE TABLE union_collab_candidate.invitation_grant (
 invitation_id integer PRIMARY KEY REFERENCES public.space_invitations(id) ON DELETE CASCADE,
 grant_id integer UNIQUE REFERENCES public.space_permissions(id) ON DELETE SET NULL,
 accepted_user_id text NOT NULL,
 accepted_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE union_collab_candidate.invitation_grant ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION union_collab_candidate.issue_invitation(p_actor text,p_workspace integer,p_email text,p_token text,p_expiry timestamptz)
RETURNS integer LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog AS $fn$
DECLARE result integer;
BEGIN
 IF p_actor IS NULL OR NOT EXISTS(SELECT 1 FROM public.workspaces WHERE id=p_workspace AND owner_user_id=p_actor AND status='active' FOR UPDATE) THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 IF p_email IS NULL OR length(p_email)>254 OR position('@' in p_email)<2 OR p_token IS NULL OR p_token !~ '^[a-f0-9]{64}$' OR p_expiry IS NULL OR p_expiry<=now() OR p_expiry>now()+interval '7 days' THEN RAISE EXCEPTION 'Invalid invitation' USING ERRCODE='22023'; END IF;
 INSERT INTO public.space_invitations(workspace_id,email,scope,token,invited_by,status,expires_at)
 VALUES(p_workspace,lower(btrim(p_email)),'contribute','sha256:'||encode(sha256(convert_to(p_token,'UTF8')),'hex'),p_actor,'pending',p_expiry) RETURNING id INTO result;
 RETURN result;
END $fn$;
CREATE FUNCTION union_collab_candidate.accept_invitation(p_actor text,p_verified_email text,p_token text)
RETURNS integer LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog AS $fn$
DECLARE inv public.space_invitations%ROWTYPE; iid integer; gid integer; link union_collab_candidate.invitation_grant%ROWTYPE;
BEGIN
 IF p_actor IS NULL OR p_verified_email IS NULL OR p_token IS NULL OR p_token !~ '^[a-f0-9]{64}$' THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 SELECT * INTO inv FROM public.space_invitations WHERE token='sha256:'||encode(sha256(convert_to(p_token,'UTF8')),'hex');
 IF NOT FOUND OR inv.email IS DISTINCT FROM lower(btrim(p_verified_email)) THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 -- Lock workspace before invitation (same order as revocation). Owner must still be inviter.
 IF NOT EXISTS(SELECT 1 FROM public.workspaces WHERE id=inv.workspace_id AND owner_user_id=inv.invited_by AND status='active' FOR UPDATE) THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 SELECT * INTO STRICT inv FROM public.space_invitations WHERE id=inv.id FOR UPDATE;
 IF inv.email IS DISTINCT FROM lower(btrim(p_verified_email)) OR inv.scope<>'contribute' OR inv.expires_at IS NULL OR inv.expires_at<=now() OR inv.invited_by=p_actor THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 IF inv.status='accepted' THEN
  SELECT * INTO link FROM union_collab_candidate.invitation_grant WHERE invitation_id=inv.id;
  IF FOUND AND link.accepted_user_id=p_actor AND link.grant_id IS NOT NULL AND EXISTS(SELECT 1 FROM public.space_permissions WHERE id=link.grant_id AND (expires_at IS NULL OR expires_at>now())) THEN RETURN link.grant_id; END IF;
  RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501';
 END IF;
 IF inv.status<>'pending' THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 IF (SELECT count(*) FROM public.identities WHERE user_id=p_actor)<>1 THEN RAISE EXCEPTION 'Identity required' USING ERRCODE='42501'; END IF;
 SELECT id INTO STRICT iid FROM public.identities WHERE user_id=p_actor;
 INSERT INTO public.space_permissions(workspace_id,subject_type,subject_id,scope,resources,note,expires_at)
 VALUES(inv.workspace_id,'user',iid,'contribute','{}'::jsonb,'UNION candidate invitation',inv.expires_at) RETURNING id INTO gid;
 INSERT INTO union_collab_candidate.invitation_grant(invitation_id,grant_id,accepted_user_id) VALUES(inv.id,gid,p_actor);
 UPDATE public.space_invitations SET status='accepted' WHERE id=inv.id;
 RETURN gid;
END $fn$;
CREATE FUNCTION union_collab_candidate.revoke_invitation(p_actor text,p_id integer)
RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog AS $fn$
DECLARE inv public.space_invitations%ROWTYPE;
BEGIN
 SELECT * INTO inv FROM public.space_invitations WHERE id=p_id;
 IF NOT FOUND OR p_actor IS NULL OR NOT EXISTS(SELECT 1 FROM public.workspaces WHERE id=inv.workspace_id AND owner_user_id=p_actor FOR UPDATE) THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 SELECT * INTO STRICT inv FROM public.space_invitations WHERE id=p_id FOR UPDATE;
 DELETE FROM public.space_permissions WHERE id IN (SELECT grant_id FROM union_collab_candidate.invitation_grant WHERE invitation_id=p_id);
 UPDATE public.space_invitations SET status='revoked' WHERE id=p_id;
END $fn$;
REVOKE ALL ON ALL TABLES IN SCHEMA union_collab_candidate FROM PUBLIC,anon,authenticated;
REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA union_collab_candidate FROM PUBLIC,anon,authenticated;
