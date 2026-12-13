-- Candidate only: install transactionally after isolated tests. No hosted activation.
CREATE OR REPLACE FUNCTION public.union_booking_guard() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
BEGIN
 IF TG_OP='UPDATE' AND NEW.subject_user_id IS DISTINCT FROM OLD.subject_user_id THEN
  RAISE EXCEPTION 'Agenda owner immutable' USING ERRCODE='42501';
 END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('union-booking:'||NEW.subject_user_id,0));
 IF NEW.starts_at IS NOT NULL AND EXISTS (
  SELECT 1 FROM public.agenda_entries e WHERE e.subject_user_id=NEW.subject_user_id
   AND e.id IS DISTINCT FROM NEW.id AND e.starts_at IS NOT NULL
   AND (NEW.source='booking-private' OR e.source='booking-private')
   AND NEW.starts_at < CASE WHEN e.ends_at>e.starts_at THEN e.ends_at ELSE e.starts_at+interval '24 hours' END
   AND e.starts_at < CASE WHEN NEW.ends_at>NEW.starts_at THEN NEW.ends_at ELSE NEW.starts_at+interval '24 hours' END
 ) THEN RAISE EXCEPTION 'Agenda conflict' USING ERRCODE='23P01'; END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.union_booking_guard() FROM PUBLIC,anon,authenticated;
DROP TRIGGER IF EXISTS union_booking_guard ON public.agenda_entries;
CREATE TRIGGER union_booking_guard BEFORE INSERT OR UPDATE ON public.agenda_entries
FOR EACH ROW EXECUTE FUNCTION public.union_booking_guard();
CREATE OR REPLACE FUNCTION public.union_plan_private(p_workspace integer,p_offer integer,p_start timestamptz,p_end timestamptz)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $$
DECLARE actor text:=auth.uid()::text; o jsonb; result integer;
BEGIN
 IF actor IS NULL OR coalesce(auth.jwt()->>'is_anonymous','false')<>'false' THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 IF p_start IS NULL OR p_end IS NULL OR NOT isfinite(p_start) OR NOT isfinite(p_end) OR p_start<now() OR p_end>now()+interval '366 days' OR p_end<=p_start THEN RAISE EXCEPTION 'Invalid interval' USING ERRCODE='22023'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('union-booking:'||actor,0));
 PERFORM 1 FROM public.workspaces WHERE id=p_workspace AND owner_user_id=actor FOR SHARE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 SELECT content->'offer' INTO o FROM public.publications WHERE id=p_offer AND workspace_id=p_workspace AND kind='booking-offer' AND visibility='private' AND content->>'version'='1' FOR SHARE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Offer unavailable' USING ERRCODE='42501'; END IF;
 IF coalesce(o->>'duration','') !~ '^[0-9]{1,3}$' OR coalesce(o->>'title','')='' THEN RAISE EXCEPTION 'Invalid offer' USING ERRCODE='22023'; END IF;
 IF (o->>'duration')::integer NOT BETWEEN 15 AND 720 OR (o->>'duration')::integer % 15<>0 OR extract(epoch FROM p_end-p_start)<>(o->>'duration')::integer*60 THEN RAISE EXCEPTION 'Invalid duration' USING ERRCODE='22023'; END IF;
 INSERT INTO public.agenda_entries(subject_user_id,workspace_id,title,location,starts_at,ends_at,visibility,source,source_id)
 VALUES(actor,p_workspace,o->>'title',nullif(o->>'location',''),p_start,p_end,'private','booking-private',p_offer) RETURNING id INTO result;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.union_plan_private(integer,integer,timestamptz,timestamptz) FROM PUBLIC,anon,authenticated;
-- RPC remains server-gated by API plus authenticated owner check; enable only in isolated lab.
GRANT EXECUTE ON FUNCTION public.union_plan_private(integer,integer,timestamptz,timestamptz) TO authenticated;
NOTIFY pgrst,'reload schema';
