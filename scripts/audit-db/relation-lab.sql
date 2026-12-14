-- Isolated project-level relation candidate. Never apply directly to hosted database.
-- Actor and confirmed email are supplied ONLY by a trusted server after Auth verification.
CREATE SCHEMA union_relation_lab;
REVOKE ALL ON SCHEMA union_relation_lab FROM PUBLIC,anon,authenticated;
CREATE TABLE union_relation_lab.share (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 intake_id integer NOT NULL REFERENCES public.publications(id) ON DELETE CASCADE,
 workspace_id integer NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
 owner_id text NOT NULL,
 email text NOT NULL,
 token_hash text NOT NULL UNIQUE,
 invite_expires timestamptz NOT NULL,
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','accepted','revoked')),
 recipient_id text,
 shared_title text NOT NULL CHECK(length(shared_title) BETWEEN 1 AND 160),
 shared_update text NOT NULL CHECK(length(shared_update)<=2000),
 shared_due date,
 version integer NOT NULL DEFAULT 1 CHECK(version>0),
 acknowledged_version integer,
 CHECK(status<>'accepted' OR recipient_id IS NOT NULL),
 CHECK(acknowledged_version IS NULL OR acknowledged_version=version)
);
CREATE UNIQUE INDEX one_live_share ON union_relation_lab.share(intake_id,email) WHERE status IN ('pending','accepted');
ALTER TABLE union_relation_lab.share ENABLE ROW LEVEL SECURITY;
-- Lock order: workspace -> source publication -> share. Do not copy private notes or grants.
CREATE FUNCTION union_relation_lab.lock_source(p_workspace integer,p_intake integer,p_owner text)
RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog AS $fn$
BEGIN
 IF p_owner IS NULL OR NOT EXISTS(SELECT 1 FROM public.workspaces WHERE id=p_workspace AND owner_user_id=p_owner AND status='active' FOR UPDATE) THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.publications WHERE id=p_intake AND workspace_id=p_workspace AND kind='project-intake' AND visibility='private' FOR UPDATE) THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
END $fn$;
CREATE FUNCTION union_relation_lab.issue(p_actor text,p_workspace integer,p_intake integer,p_email text,p_token text,p_expiry timestamptz,p_title text,p_update text,p_due date)
RETURNS bigint LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog AS $fn$
DECLARE sid bigint;
BEGIN
 PERFORM union_relation_lab.lock_source(p_workspace,p_intake,p_actor);
 IF p_email IS NULL OR length(btrim(p_email)) NOT BETWEEN 3 AND 254 OR position('@' in p_email)<2 OR p_token IS NULL OR p_token !~ '^[a-f0-9]{64}$' OR p_expiry IS NULL OR p_expiry<=now() OR p_expiry>now()+interval '7 days' OR p_title IS NULL OR length(btrim(p_title)) NOT BETWEEN 1 AND 160 OR p_update IS NULL OR length(p_update)>2000 OR (p_due IS NOT NULL AND NOT isfinite(p_due)) THEN RAISE EXCEPTION 'Invalid invitation' USING ERRCODE='22023'; END IF;
 -- Explicit owner action can replace expired pending invitations, not accepted access.
 UPDATE union_relation_lab.share SET status='revoked' WHERE intake_id=p_intake AND email=lower(btrim(p_email)) AND status='pending' AND invite_expires<=now();
 INSERT INTO union_relation_lab.share(intake_id,workspace_id,owner_id,email,token_hash,invite_expires,shared_title,shared_update,shared_due)
 VALUES(p_intake,p_workspace,p_actor,lower(btrim(p_email)),encode(sha256(convert_to(p_token,'UTF8')),'hex'),p_expiry,btrim(p_title),p_update,p_due) RETURNING id INTO sid;
 RETURN sid;
END $fn$;
CREATE FUNCTION union_relation_lab.accept(p_actor text,p_verified_email text,p_token text)
RETURNS bigint LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog AS $fn$
DECLARE s union_relation_lab.share%ROWTYPE;
BEGIN
 IF p_actor IS NULL OR p_verified_email IS NULL OR p_token IS NULL OR p_token !~ '^[a-f0-9]{64}$' THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 SELECT * INTO s FROM union_relation_lab.share WHERE token_hash=encode(sha256(convert_to(p_token,'UTF8')),'hex');
 IF NOT FOUND OR s.email<>lower(btrim(p_verified_email)) OR s.owner_id=p_actor THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 PERFORM union_relation_lab.lock_source(s.workspace_id,s.intake_id,s.owner_id);
 SELECT * INTO STRICT s FROM union_relation_lab.share WHERE id=s.id FOR UPDATE;
 IF s.email<>lower(btrim(p_verified_email)) OR s.invite_expires<=now() OR s.status='revoked' THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 IF s.status='accepted' THEN
  IF s.recipient_id=p_actor THEN RETURN s.id; END IF;
  RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501';
 END IF;
 IF (SELECT count(*) FROM public.identities WHERE user_id=p_actor)<>1 THEN RAISE EXCEPTION 'Identity required' USING ERRCODE='42501'; END IF;
 UPDATE union_relation_lab.share SET status='accepted',recipient_id=p_actor WHERE id=s.id;
 RETURN s.id;
END $fn$;
CREATE FUNCTION union_relation_lab.read_shared(p_actor text,p_id bigint)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog AS $fn$
DECLARE s union_relation_lab.share%ROWTYPE;
BEGIN
 SELECT * INTO s FROM union_relation_lab.share WHERE id=p_id;
 IF NOT FOUND OR p_actor IS NULL OR (s.owner_id<>p_actor AND (s.status<>'accepted' OR s.recipient_id IS DISTINCT FROM p_actor)) THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 PERFORM union_relation_lab.lock_source(s.workspace_id,s.intake_id,s.owner_id);
 SELECT * INTO STRICT s FROM union_relation_lab.share WHERE id=p_id FOR UPDATE;
 IF s.owner_id<>p_actor AND (s.status<>'accepted' OR s.recipient_id IS DISTINCT FROM p_actor) THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 RETURN jsonb_build_object('id',s.id,'title',s.shared_title,'update',s.shared_update,'due',s.shared_due,'status',s.status,'version',s.version,'acknowledged',coalesce(s.acknowledged_version=s.version,false),'role',CASE WHEN s.owner_id=p_actor THEN 'owner' ELSE 'recipient' END);
END $fn$;
CREATE FUNCTION union_relation_lab.update_shared(p_actor text,p_id bigint,p_expected integer,p_title text,p_update text,p_due date)
RETURNS integer LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog AS $fn$
DECLARE s union_relation_lab.share%ROWTYPE; v integer;
BEGIN
 SELECT * INTO s FROM union_relation_lab.share WHERE id=p_id;
 IF NOT FOUND OR p_actor IS NULL OR s.owner_id<>p_actor THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 PERFORM union_relation_lab.lock_source(s.workspace_id,s.intake_id,p_actor);
 SELECT * INTO STRICT s FROM union_relation_lab.share WHERE id=p_id FOR UPDATE;
 IF s.status NOT IN ('pending','accepted') THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 IF p_expected IS DISTINCT FROM s.version THEN RAISE EXCEPTION 'Version conflict' USING ERRCODE='40001'; END IF;
 IF p_title IS NULL OR length(btrim(p_title)) NOT BETWEEN 1 AND 160 OR p_update IS NULL OR length(p_update)>2000 OR (p_due IS NOT NULL AND NOT isfinite(p_due)) THEN RAISE EXCEPTION 'Invalid update' USING ERRCODE='22023'; END IF;
 UPDATE union_relation_lab.share SET shared_title=btrim(p_title),shared_update=p_update,shared_due=p_due,version=version+1,acknowledged_version=NULL WHERE id=p_id RETURNING version INTO v;
 RETURN v;
END $fn$;
CREATE FUNCTION union_relation_lab.acknowledge(p_actor text,p_id bigint,p_expected integer)
RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog AS $fn$
DECLARE s union_relation_lab.share%ROWTYPE;
BEGIN
 SELECT * INTO s FROM union_relation_lab.share WHERE id=p_id;
 IF NOT FOUND OR p_actor IS NULL OR s.status<>'accepted' OR s.recipient_id IS DISTINCT FROM p_actor THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 PERFORM union_relation_lab.lock_source(s.workspace_id,s.intake_id,s.owner_id);
 SELECT * INTO STRICT s FROM union_relation_lab.share WHERE id=p_id FOR UPDATE;
 IF s.status<>'accepted' OR s.recipient_id IS DISTINCT FROM p_actor THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 IF p_expected IS DISTINCT FROM s.version THEN RAISE EXCEPTION 'Version conflict' USING ERRCODE='40001'; END IF;
 UPDATE union_relation_lab.share SET acknowledged_version=version WHERE id=p_id;
END $fn$;
CREATE FUNCTION union_relation_lab.revoke(p_actor text,p_id bigint)
RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog AS $fn$
DECLARE s union_relation_lab.share%ROWTYPE;
BEGIN
 SELECT * INTO s FROM union_relation_lab.share WHERE id=p_id;
 IF NOT FOUND OR p_actor IS NULL OR s.owner_id<>p_actor THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 PERFORM union_relation_lab.lock_source(s.workspace_id,s.intake_id,p_actor);
 UPDATE union_relation_lab.share SET status='revoked',acknowledged_version=NULL WHERE id=p_id;
END $fn$;
CREATE FUNCTION union_relation_lab.my_shared(p_actor text)
RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path=pg_catalog AS $fn$
 SELECT coalesce(jsonb_agg(jsonb_build_object('id',s.id,'title',s.shared_title,'update',s.shared_update,'due',s.shared_due,'status',s.status,'version',s.version,'acknowledged',coalesce(s.acknowledged_version=s.version,false),'role',CASE WHEN s.owner_id=p_actor THEN 'owner' ELSE 'recipient' END) ORDER BY s.id),'[]'::jsonb)
 FROM union_relation_lab.share s JOIN public.workspaces w ON w.id=s.workspace_id AND w.owner_user_id=s.owner_id AND w.status='active'
 JOIN public.publications p ON p.id=s.intake_id AND p.workspace_id=w.id AND p.kind='project-intake' AND p.visibility='private'
 WHERE p_actor IS NOT NULL AND (s.owner_id=p_actor OR (s.status='accepted' AND s.recipient_id=p_actor))
$fn$;
REVOKE ALL ON ALL TABLES IN SCHEMA union_relation_lab FROM PUBLIC,anon,authenticated;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA union_relation_lab FROM PUBLIC,anon,authenticated;
REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA union_relation_lab FROM PUBLIC,anon,authenticated;
