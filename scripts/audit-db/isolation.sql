-- Synthetic fixtures; broad test grants expose accidental RLS policy holes.
-- These grants are NEVER applied to production.
BEGIN;
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
INSERT INTO public.weddings(user_id,slug,published) VALUES ('11111111-1111-4111-8111-111111111111','audit-private',false);
INSERT INTO public.documents(wedding_id,title,visibility) SELECT id,'audit-document','provider' FROM public.weddings WHERE slug='audit-private';
INSERT INTO public.wedding_messages(wedding_id,body,visibility) SELECT id,'audit-message','providers' FROM public.weddings WHERE slug='audit-private';
INSERT INTO public.workspaces(owner_user_id,slug,title,published) VALUES ('11111111-1111-4111-8111-111111111111','audit-space','Audit',false);
INSERT INTO public.publications(workspace_id,title,visibility) SELECT id,'audit-publication','private' FROM public.workspaces WHERE slug='audit-space';
INSERT INTO public.agenda_entries(subject_user_id,title,visibility) VALUES ('11111111-1111-4111-8111-111111111111','audit-agenda','private');
SET LOCAL ROLE anon;
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM public.weddings WHERE slug='audit-private') OR EXISTS(SELECT 1 FROM public.publications WHERE title='audit-publication') OR EXISTS(SELECT 1 FROM public.agenda_entries WHERE title='audit-agenda') THEN RAISE EXCEPTION 'Anonymous private-data leak'; END IF;
END $$;
RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',true);
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM public.documents WHERE title='audit-document') OR EXISTS(SELECT 1 FROM public.wedding_messages WHERE body='audit-message') OR EXISTS(SELECT 1 FROM public.publications WHERE title='audit-publication') OR EXISTS(SELECT 1 FROM public.agenda_entries WHERE title='audit-agenda') THEN RAISE EXCEPTION 'Authenticated outsider private-data leak'; END IF;
END $$;
SELECT set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
DO $$ BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.workspaces WHERE slug='audit-space') OR NOT EXISTS(SELECT 1 FROM public.agenda_entries WHERE title='audit-agenda') THEN RAISE EXCEPTION 'Owner cannot read own workspace or agenda'; END IF;
END $$;
ROLLBACK;
