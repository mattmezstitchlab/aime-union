BEGIN;
INSERT INTO public.workspaces(owner_user_id,slug,title) VALUES ('11111111-1111-4111-8111-111111111111','live-audit-a','A'),('22222222-2222-4222-8222-222222222222','live-audit-b','B');
INSERT INTO public.agenda_entries(subject_user_id,workspace_id,title,visibility) SELECT owner_user_id,id,'live-audit-moment','private' FROM public.workspaces WHERE slug='live-audit-a';
INSERT INTO public.publications(workspace_id,title,kind,visibility,content) SELECT workspace_id,'live-audit-music','live-music','private',jsonb_build_object('agenda_id',id) FROM public.agenda_entries WHERE title='live-audit-moment';
DO $$
BEGIN
 BEGIN
 UPDATE public.publications SET visibility='public' WHERE title='live-audit-music';
 RAISE EXCEPTION 'Private publication exposed';
 EXCEPTION WHEN check_violation THEN NULL; END;
 BEGIN
 DELETE FROM public.agenda_entries WHERE title='live-audit-moment';
 RAISE EXCEPTION 'Referenced moment deleted';
 EXCEPTION WHEN check_violation THEN NULL; END;
 BEGIN
 UPDATE public.publications SET workspace_id=(SELECT id FROM public.workspaces WHERE slug='live-audit-b') WHERE title='live-audit-music';
 RAISE EXCEPTION 'Cross-space reference accepted';
 EXCEPTION WHEN check_violation THEN NULL; END;
 UPDATE public.agenda_entries SET title='live-audit-renamed' WHERE title='live-audit-moment';
 DELETE FROM public.publications WHERE title='live-audit-music';
 DELETE FROM public.agenda_entries WHERE title='live-audit-renamed';
 IF NOT FOUND THEN RAISE EXCEPTION 'Detached moment could not be deleted'; END IF;
END $$;
ROLLBACK;
