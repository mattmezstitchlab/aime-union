-- LIVE references and private instrument records. No silent cleanup of existing data.
ALTER TABLE public.publications ADD CONSTRAINT union_live_private
 CHECK(kind NOT IN ('live-team','live-music','live-room','memoria-entry') OR visibility='private');
CREATE FUNCTION public.union_live_ids(k text,c jsonb) RETURNS integer[]
LANGUAGE plpgsql IMMUTABLE SET search_path=pg_catalog AS $$
DECLARE ids integer[]; v jsonb;
BEGIN
 IF k IN ('live-team','live-music') THEN v=jsonb_build_array(c->'agenda_id');
 ELSIF k='live-room' THEN v=c->'entry'->'agenda_ids';
 ELSE RETURN ARRAY[]::integer[]; END IF;
 IF v IS NULL OR jsonb_typeof(v)<>'array' OR jsonb_array_length(v)>100 THEN
  RAISE EXCEPTION 'LIVE: invalid references' USING ERRCODE='23514';
 END IF;
 IF EXISTS(SELECT 1 FROM jsonb_array_elements(v) a WHERE jsonb_typeof(a)<>'number' OR a::text !~ '^[1-9][0-9]{0,9}$' OR (CASE WHEN a::text ~ '^[1-9][0-9]{0,9}$' THEN a::text::numeric ELSE 0 END)>2147483647) THEN
  RAISE EXCEPTION 'LIVE: invalid moment id' USING ERRCODE='23514';
 END IF;
 SELECT coalesce(array_agg(DISTINCT a::text::integer ORDER BY a::text::integer),ARRAY[]::integer[]) INTO ids FROM jsonb_array_elements(v) a;
 RETURN ids;
END $$;
CREATE FUNCTION public.union_live_publication_guard() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE aid integer; m public.agenda_entries%ROWTYPE; owner_id text;
BEGIN
 IF NEW.kind NOT IN ('live-team','live-music','live-room') THEN RETURN NEW; END IF;
 IF current_setting('transaction_isolation')<>'read committed' THEN RAISE EXCEPTION 'LIVE: read committed required' USING ERRCODE='40001'; END IF;
 SELECT owner_user_id INTO owner_id FROM public.workspaces WHERE id=NEW.workspace_id;
 FOREACH aid IN ARRAY public.union_live_ids(NEW.kind,NEW.content) LOOP
  SELECT * INTO m FROM public.agenda_entries WHERE id=aid FOR UPDATE;
  IF NOT FOUND OR m.workspace_id IS DISTINCT FROM NEW.workspace_id OR m.subject_user_id IS DISTINCT FROM owner_id OR m.visibility<>'private' THEN
   RAISE EXCEPTION 'LIVE: moment outside private space or unavailable' USING ERRCODE='23514';
  END IF;
 END LOOP;
 RETURN NEW;
END $$;
CREATE FUNCTION public.union_live_agenda_guard() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
BEGIN
 IF TG_OP='UPDATE' THEN
  IF NEW.id=OLD.id AND NEW.workspace_id IS NOT DISTINCT FROM OLD.workspace_id AND NEW.subject_user_id=OLD.subject_user_id AND NEW.visibility=OLD.visibility THEN RETURN NEW; END IF;
 END IF;
 IF OLD.workspace_id IS NOT NULL THEN
  IF current_setting('transaction_isolation')<>'read committed' THEN RAISE EXCEPTION 'LIVE: read committed required' USING ERRCODE='40001'; END IF;
  IF EXISTS(SELECT 1 FROM public.publications p WHERE p.workspace_id=OLD.workspace_id AND p.kind IN ('live-team','live-music','live-room') AND OLD.id=ANY(public.union_live_ids(p.kind,p.content))) THEN
   RAISE EXCEPTION 'LIVE: detach references first' USING ERRCODE='23514';
  END IF;
 END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.union_live_ids(text,jsonb) FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION public.union_live_publication_guard() FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION public.union_live_agenda_guard() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER union_live_publication_guard BEFORE INSERT OR UPDATE OF kind,workspace_id,content ON public.publications FOR EACH ROW EXECUTE FUNCTION public.union_live_publication_guard();
CREATE TRIGGER union_live_agenda_guard BEFORE DELETE OR UPDATE OF id,workspace_id,subject_user_id,visibility ON public.agenda_entries FOR EACH ROW EXECUTE FUNCTION public.union_live_agenda_guard();
-- Validate existing rows with the same guard; inconsistent data aborts migration.
UPDATE public.publications SET content=content WHERE kind IN ('live-team','live-music','live-room');
