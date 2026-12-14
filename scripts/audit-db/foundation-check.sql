BEGIN;
DO $$ BEGIN
 IF (SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind='r' AND c.relrowsecurity)<>27 THEN RAISE EXCEPTION 'Missing RLS/table'; END IF;
 IF EXISTS(SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind='r' AND has_table_privilege('anon',c.oid,'SELECT,INSERT,UPDATE,DELETE')) THEN RAISE EXCEPTION 'Anonymous table access'; END IF;
 IF EXISTS(SELECT 1 FROM unnest(ARRAY['relations','space_invitations','space_permissions']) AS t(name) WHERE has_table_privilege('authenticated','public.'||t.name,'SELECT,INSERT,UPDATE,DELETE')) THEN RAISE EXCEPTION 'Collaboration unexpectedly opened'; END IF;
 IF (SELECT count(*) FROM public.publications WHERE title IN ('Foundation intake','Foundation public flag'))<>2 THEN RAISE EXCEPTION 'Publication restore mismatch'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.publications WHERE title='Foundation intake' AND content->'intake'->>'need'='Synthetic private note') THEN RAISE EXCEPTION 'JSON data mismatch'; END IF;
END $$;
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',true);
SELECT set_config('request.jwt.claims','{"email":"foundation-owner@example.invalid","is_anonymous":false}',true);
DO $$ DECLARE wid integer; pid integer; BEGIN
 SELECT id INTO STRICT wid FROM public.workspaces WHERE slug='foundation-public-flag';
 IF NOT EXISTS(SELECT 1 FROM public.publications WHERE title='Foundation intake') OR NOT EXISTS(SELECT 1 FROM public.agenda_entries WHERE title='Foundation agenda') THEN RAISE EXCEPTION 'Owner access missing'; END IF;
 IF EXISTS(SELECT 1 FROM public.workspaces WHERE slug='foundation-other') THEN RAISE EXCEPTION 'Other workspace leaked'; END IF;
 INSERT INTO public.publications(workspace_id,title,kind,visibility) VALUES(wid,'Foundation sequence probe','project-intake','private') RETURNING id INTO pid;
 IF pid<1 THEN RAISE EXCEPTION 'Sequence failure'; END IF;
END $$;
SELECT set_config('request.jwt.claim.sub','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',true);
SELECT set_config('request.jwt.claims','{"email":"foundation-outsider@example.invalid","is_anonymous":false}',true);
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM public.publications WHERE title IN ('Foundation intake','Foundation public flag')) OR EXISTS(SELECT 1 FROM public.workspaces WHERE slug='foundation-public-flag') OR EXISTS(SELECT 1 FROM public.agenda_entries WHERE title='Foundation agenda') THEN RAISE EXCEPTION 'Outsider leak'; END IF;
END $$;
SELECT set_config('request.jwt.claim.sub','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',true);
SELECT set_config('request.jwt.claims','{"email":"foundation-owner@example.invalid","is_anonymous":true}',true);
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM public.workspaces WHERE slug='foundation-public-flag') THEN RAISE EXCEPTION 'Anonymous sign-in leak'; END IF;
END $$;
RESET ROLE;
ROLLBACK;
SELECT 'PASS hosted policy parity, owner/outsider/anonymous, JSON and sequences' AS result;
