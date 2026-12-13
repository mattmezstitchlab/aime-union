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
INSERT INTO public.weddings(user_id,slug,published) VALUES ('11111111-1111-4111-8111-111111111111','audit-public',true);
INSERT INTO public.members(wedding_id,user_id,email,name,role,status) SELECT id,'33333333-3333-4333-8333-333333333333','member@example.invalid','Member','provider','active' FROM public.weddings WHERE slug='audit-private';
INSERT INTO public.documents(wedding_id,title,visibility) SELECT id,'audit-team','team' FROM public.weddings WHERE slug='audit-private';
INSERT INTO public.workspaces(owner_user_id,slug,title,published) VALUES ('11111111-1111-4111-8111-111111111111','audit-public-space','Public',true);
INSERT INTO public.publications(workspace_id,title,visibility,kind) SELECT id,'audit-offer','public','booking-offer' FROM public.workspaces WHERE slug='audit-public-space';
INSERT INTO public.publications(workspace_id,title,visibility) SELECT id,'audit-visible','public' FROM public.workspaces WHERE slug='audit-public-space';
INSERT INTO public.media(wedding_id,user_id,file_name,mime_type,data) SELECT id,user_id,'audit-private-image','image/png','aW1hZ2U=' FROM public.weddings WHERE slug='audit-public';
INSERT INTO public.publications(workspace_id,title,visibility,kind) SELECT id,'audit-shop','public','shop-resource' FROM public.workspaces WHERE slug='audit-public-space';
INSERT INTO public.publications(workspace_id,title,visibility,kind) SELECT id,'audit-journal','public','journal-draft' FROM public.workspaces WHERE slug='audit-public-space';
INSERT INTO public.publications(workspace_id,title,visibility,kind) SELECT id,'audit-intake','public','project-intake' FROM public.workspaces WHERE slug='audit-public-space';
SET LOCAL ROLE anon;
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM public.weddings WHERE slug='audit-private') OR EXISTS(SELECT 1 FROM public.publications WHERE title='audit-publication') OR EXISTS(SELECT 1 FROM public.agenda_entries WHERE title='audit-agenda') THEN RAISE EXCEPTION 'Anonymous private-data leak'; END IF;
 IF EXISTS(SELECT 1 FROM public.media WHERE file_name='audit-private-image') THEN RAISE EXCEPTION 'Anonymous media leak'; END IF;
 IF EXISTS(SELECT 1 FROM public.publications WHERE title IN ('audit-offer','audit-shop','audit-journal','audit-intake')) OR NOT EXISTS(SELECT 1 FROM public.publications WHERE title='audit-visible') THEN RAISE EXCEPTION 'Public offer filtering failed'; END IF;
 BEGIN
  INSERT INTO public.guests(wedding_id,user_id,name) SELECT id,'forged','forged' FROM public.weddings WHERE slug='audit-public';
  RAISE EXCEPTION 'Direct public RSVP unexpectedly permitted';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',true);
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM public.media WHERE file_name='audit-private-image') THEN RAISE EXCEPTION 'Outsider media leak'; END IF;
 IF EXISTS(SELECT 1 FROM public.documents WHERE title='audit-document') OR EXISTS(SELECT 1 FROM public.wedding_messages WHERE body='audit-message') OR EXISTS(SELECT 1 FROM public.publications WHERE title='audit-publication') OR EXISTS(SELECT 1 FROM public.agenda_entries WHERE title='audit-agenda') THEN RAISE EXCEPTION 'Authenticated outsider private-data leak'; END IF;
END $$;
SELECT set_config('request.jwt.claim.sub','33333333-3333-4333-8333-333333333333',true);
DO $$ BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.documents WHERE title='audit-document') OR EXISTS(SELECT 1 FROM public.documents WHERE title='audit-team') THEN RAISE EXCEPTION 'Member visibility failed'; END IF;
 UPDATE public.members SET role='owner' WHERE user_id='33333333-3333-4333-8333-333333333333';
 IF FOUND THEN RAISE EXCEPTION 'Member self-promotion'; END IF;
END $$;
SELECT set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
DO $$ BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.media WHERE file_name='audit-private-image') THEN RAISE EXCEPTION 'Owner media unavailable'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.workspaces WHERE slug='audit-space') OR NOT EXISTS(SELECT 1 FROM public.agenda_entries WHERE title='audit-agenda') THEN RAISE EXCEPTION 'Owner cannot read own workspace or agenda'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.documents WHERE title='audit-team') OR NOT EXISTS(SELECT 1 FROM public.publications WHERE title='audit-publication') THEN RAISE EXCEPTION 'Owner visibility failed'; END IF;
END $$;
ROLLBACK;
