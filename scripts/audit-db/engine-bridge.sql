-- Test-only bridge: existing identities, workspaces, grants, private offers and personal agenda.
-- No application role gets access. auth.uid() is the disposable test shim.
SET search_path=union_engine_lab,public,pg_catalog;
CREATE TABLE bridge_request (
 commitment_id bigint PRIMARY KEY REFERENCES commitment(id),
 workspace_id integer NOT NULL REFERENCES public.workspaces(id)
);
CREATE TABLE bridge_offer (
 commitment_id bigint NOT NULL, provider_id text NOT NULL,
 offer_id integer NOT NULL, terms jsonb NOT NULL,
 PRIMARY KEY(commitment_id,provider_id),
 FOREIGN KEY(commitment_id,provider_id) REFERENCES participant(commitment_id,provider_id)
);
CREATE FUNCTION account_actor() RETURNS text LANGUAGE plpgsql SECURITY INVOKER SET search_path=union_engine_lab,public,pg_catalog AS $fn$
DECLARE actor text:=auth.uid()::text;
BEGIN
 IF actor IS NULL OR (SELECT count(*) FROM public.identities WHERE user_id=actor)<>1 THEN RAISE EXCEPTION 'Verified identity required' USING ERRCODE='42501'; END IF;
 RETURN actor;
END $fn$;
CREATE FUNCTION eligible(p_workspace integer,p_provider text) RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path=union_engine_lab,public,pg_catalog AS $fn$
 SELECT (SELECT count(*) FROM public.identities WHERE user_id=p_provider)=1 AND EXISTS(
 SELECT 1 FROM public.space_permissions g JOIN public.identities i ON i.id=g.subject_id
 WHERE g.workspace_id=p_workspace AND g.subject_type='user' AND i.user_id=p_provider AND g.scope IN ('contribute','manage') AND (g.expires_at IS NULL OR g.expires_at>now()))
$fn$;
CREATE FUNCTION request_account(p_workspace integer,p_key text,p_title text,p_start timestamptz,p_end timestamptz,p_ids integer[]) RETURNS bigint
LANGUAGE plpgsql SECURITY INVOKER SET search_path=union_engine_lab,public,pg_catalog AS $fn$
DECLARE actor text:=account_actor(); ids text[]; cid bigint;
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.workspaces WHERE id=p_workspace AND owner_user_id=actor) THEN RAISE EXCEPTION 'Workspace forbidden' USING ERRCODE='42501'; END IF;
 IF p_start IS NULL OR p_end IS NULL OR NOT isfinite(p_start) OR NOT isfinite(p_end) OR p_start<now() OR p_end>now()+interval '366 days' OR p_end-p_start NOT BETWEEN interval '15 minutes' AND interval '12 hours' OR cardinality(p_ids) IS DISTINCT FROM 2 OR array_position(p_ids,NULL) IS NOT NULL OR p_ids[1]=p_ids[2] OR p_key IS NULL OR length(p_key)>128 THEN RAISE EXCEPTION 'Invalid request' USING ERRCODE='22023'; END IF;
 SELECT array_agg(user_id ORDER BY user_id) INTO ids FROM public.identities WHERE id=ANY(p_ids);
 IF cardinality(ids) IS DISTINCT FROM 2 OR ids[1]=ids[2] OR actor=ANY(ids) OR EXISTS(SELECT 1 FROM unnest(ids) AS x WHERE NOT eligible(p_workspace,x)) THEN RAISE EXCEPTION 'Participants unavailable' USING ERRCODE='42501'; END IF;
 INSERT INTO provider(id) SELECT x FROM unnest(ids) AS x ORDER BY x ON CONFLICT DO NOTHING;
 cid:=request_booking(actor,p_key,p_title,p_start,p_end,ids);
 INSERT INTO bridge_request VALUES(cid,p_workspace) ON CONFLICT DO NOTHING;
 IF NOT EXISTS(SELECT 1 FROM bridge_request WHERE commitment_id=cid AND workspace_id=p_workspace) THEN RAISE EXCEPTION 'Workspace mismatch' USING ERRCODE='23505'; END IF;
 RETURN cid;
END $fn$;
CREATE FUNCTION agenda_lock(p_user text) RETURNS void LANGUAGE sql VOLATILE SECURITY INVOKER SET search_path=union_engine_lab,public,pg_catalog AS $fn$
 SELECT pg_advisory_xact_lock(hashtextextended('union-engine:'||p_user,0))
$fn$;
CREATE FUNCTION guard_manual_agenda() RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path=union_engine_lab,public,pg_catalog AS $fn$
BEGIN
 IF TG_OP='UPDATE' AND NEW.subject_user_id IS DISTINCT FROM OLD.subject_user_id THEN RAISE EXCEPTION 'Agenda owner immutable in bridge' USING ERRCODE='42501'; END IF;
 PERFORM agenda_lock(NEW.subject_user_id);
 IF NEW.starts_at IS NOT NULL AND EXISTS(
 SELECT 1 FROM allocation a JOIN bridge_request b ON b.commitment_id=a.commitment_id
 WHERE a.provider_id=NEW.subject_user_id AND a.active AND a.period && tstzrange(NEW.starts_at,CASE WHEN NEW.ends_at>NEW.starts_at THEN NEW.ends_at ELSE NEW.starts_at+interval '24 hours' END,'[)'))
 THEN RAISE EXCEPTION 'Confirmed collective booking overlaps' USING ERRCODE='23P01'; END IF;
 RETURN NEW;
END $fn$;
-- Trigger for this disposable test only. Existing application writes are not enabled against this lab.
CREATE TRIGGER bridge_manual_guard BEFORE INSERT OR UPDATE ON public.agenda_entries FOR EACH ROW EXECUTE FUNCTION guard_manual_agenda();
CREATE FUNCTION accept_account(p_id bigint,p_offer integer) RETURNS text LANGUAGE plpgsql SECURITY INVOKER SET search_path=union_engine_lab,public,pg_catalog AS $fn$
DECLARE actor text:=account_actor(); c commitment%ROWTYPE; wid integer; o record; p record; previous integer;
BEGIN
 SELECT * INTO c FROM commitment WHERE id=p_id FOR UPDATE;
 SELECT workspace_id INTO wid FROM bridge_request WHERE commitment_id=p_id;
 IF wid IS NULL OR NOT EXISTS(SELECT 1 FROM participant WHERE commitment_id=p_id AND provider_id=actor) THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 IF c.status='cancelled' THEN RAISE EXCEPTION 'Cancelled' USING ERRCODE='55000'; END IF;
 SELECT offer_id INTO previous FROM bridge_offer WHERE commitment_id=p_id AND provider_id=actor;
 IF FOUND THEN
  IF previous<>p_offer OR p_offer IS NULL THEN RAISE EXCEPTION 'Offer mismatch' USING ERRCODE='23505'; END IF;
  RETURN c.status;
 END IF;
 IF lower(c.period)<now() OR NOT EXISTS(SELECT 1 FROM public.workspaces WHERE id=wid AND owner_user_id=c.coordinator) THEN RAISE EXCEPTION 'Request no longer eligible' USING ERRCODE='42501'; END IF;
 FOR p IN SELECT provider_id FROM participant WHERE commitment_id=p_id ORDER BY provider_id LOOP
  IF NOT eligible(wid,p.provider_id) THEN RAISE EXCEPTION 'Participant permission expired' USING ERRCODE='42501'; END IF;
  PERFORM agenda_lock(p.provider_id);
 END LOOP;
 SELECT pub.id,pub.content INTO o FROM public.publications pub JOIN public.workspaces w ON w.id=pub.workspace_id WHERE pub.id=p_offer AND pub.kind='booking-offer' AND pub.visibility='private' AND w.owner_user_id=actor;
 IF NOT FOUND OR o.content->>'version' IS DISTINCT FROM '1' OR o.content->'offer'->>'pricing' IS DISTINCT FROM 'free' OR o.content->'offer'->>'duration' IS DISTINCT FROM (extract(epoch FROM upper(c.period)-lower(c.period))/60)::integer::text OR extract(epoch FROM upper(c.period)-lower(c.period))::numeric % 900<>0 THEN RAISE EXCEPTION 'Eligible free offer required' USING ERRCODE='22023'; END IF;
 IF NOT EXISTS(SELECT 1 FROM participant WHERE commitment_id=p_id AND provider_id<>actor AND NOT accepted) AND EXISTS(
 SELECT 1 FROM participant pp JOIN public.agenda_entries e ON e.subject_user_id=pp.provider_id
 WHERE pp.commitment_id=p_id AND e.starts_at IS NOT NULL AND c.period && tstzrange(e.starts_at,CASE WHEN e.ends_at>e.starts_at THEN e.ends_at ELSE e.starts_at+interval '24 hours' END,'[)'))
 THEN RAISE EXCEPTION 'Private agenda conflict' USING ERRCODE='23P01'; END IF;
 INSERT INTO bridge_offer VALUES(p_id,actor,p_offer,o.content->'offer');
 RETURN accept_booking(actor,p_id);
END $fn$;
CREATE FUNCTION cancel_account(p_id bigint,p_version integer) RETURNS text LANGUAGE plpgsql SECURITY INVOKER SET search_path=union_engine_lab,public,pg_catalog AS $fn$
BEGIN
 IF NOT EXISTS(SELECT 1 FROM bridge_request WHERE commitment_id=p_id) THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 RETURN cancel_booking(account_actor(),p_id,p_version);
END $fn$;
CREATE FUNCTION my_account_agenda() RETURNS TABLE(source text,source_id bigint,title text,starts_at timestamptz,ends_at timestamptz)
LANGUAGE plpgsql SECURITY INVOKER SET search_path=union_engine_lab,public,pg_catalog AS $fn$
DECLARE actor text:=account_actor();
BEGIN
 RETURN QUERY SELECT 'manual'::text,e.id::bigint,e.title,e.starts_at,e.ends_at FROM public.agenda_entries e WHERE e.subject_user_id=actor
 UNION ALL SELECT 'collective'::text,a.commitment_id,a.title,a.starts_at,a.ends_at FROM agenda_projection a JOIN bridge_request b ON b.commitment_id=a.commitment_id WHERE a.provider_id=actor;
END $fn$;
-- Minimal participant-facing read model. No email, user UUID, other offer terms or private agenda.
CREATE FUNCTION my_commitments() RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path=union_engine_lab,public,pg_catalog AS $fn$
DECLARE actor text:=account_actor(); result jsonb;
BEGIN
 SELECT coalesce(jsonb_agg(to_jsonb(x) ORDER BY x.starts_at,x.id),'[]'::jsonb) INTO result FROM (
  SELECT c.id,c.title,c.status,c.version,lower(c.period) AS starts_at,upper(c.period) AS ends_at,
   CASE WHEN c.coordinator=actor THEN 'coordinator' ELSE 'provider' END AS role,
   (SELECT count(*)::integer FROM participant p WHERE p.commitment_id=c.id AND p.accepted) AS accepted_count,
   coalesce((SELECT p.accepted FROM participant p WHERE p.commitment_id=c.id AND p.provider_id=actor),false) AS my_accepted,
   (c.status='requested' AND lower(c.period)>now() AND EXISTS(SELECT 1 FROM participant p WHERE p.commitment_id=c.id AND p.provider_id=actor AND NOT p.accepted) AND NOT EXISTS(SELECT 1 FROM participant p WHERE p.commitment_id=c.id AND NOT eligible(b.workspace_id,p.provider_id))) AS can_accept
  FROM commitment c JOIN bridge_request b ON b.commitment_id=c.id
  WHERE c.coordinator=actor OR EXISTS(SELECT 1 FROM participant p WHERE p.commitment_id=c.id AND p.provider_id=actor)
  ORDER BY lower(c.period),c.id LIMIT 100
 ) x;
 RETURN result;
END $fn$;
REVOKE ALL ON ALL TABLES IN SCHEMA union_engine_lab FROM PUBLIC,anon,authenticated;
REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA union_engine_lab FROM PUBLIC,anon,authenticated;
RESET search_path;
