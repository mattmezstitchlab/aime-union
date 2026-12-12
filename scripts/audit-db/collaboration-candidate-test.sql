-- Simulate observed hosted closure after all earlier CI tests.
BEGIN;
REVOKE ALL ON public.space_permissions,public.space_invitations,public.relations FROM PUBLIC,anon,authenticated;
DO $test$
DECLARE owner_id text:='eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee'; provider_id text:='ffffffff-ffff-4fff-8fff-ffffffffffff'; outsider text:='99999999-9999-4999-8999-999999999999'; wid integer; iid integer; inv integer; gid integer; tok text:=repeat('a',64); expired integer;
BEGIN
 INSERT INTO public.identities(user_id,display_name) VALUES(provider_id,'Provider') RETURNING id INTO iid;
 INSERT INTO public.workspaces(owner_user_id,slug,title) VALUES(owner_id,'candidate-collab','Candidate') RETURNING id INTO wid;
 IF has_schema_privilege('authenticated','union_collab_candidate','USAGE') OR has_schema_privilege('anon','union_collab_candidate','USAGE') OR has_table_privilege('authenticated','public.space_permissions','INSERT') THEN RAISE EXCEPTION 'Client privilege leak'; END IF;
 BEGIN
  PERFORM union_collab_candidate.issue_invitation(outsider,wid,'provider@example.invalid',tok,now()+interval '1 day');
  RAISE EXCEPTION 'Outsider invitation';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 inv:=union_collab_candidate.issue_invitation(owner_id,wid,'provider@example.invalid',tok,now()+interval '1 day');
 IF EXISTS(SELECT 1 FROM public.space_invitations WHERE id=inv AND token=tok) OR EXISTS(SELECT 1 FROM public.space_permissions WHERE workspace_id=wid) THEN RAISE EXCEPTION 'Token storage or premature grant'; END IF;
 BEGIN
  PERFORM union_collab_candidate.accept_invitation(outsider,'other@example.invalid',tok);
  RAISE EXCEPTION 'Wrong account accepted';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 gid:=union_collab_candidate.accept_invitation(provider_id,'provider@example.invalid',tok);
 IF union_collab_candidate.accept_invitation(provider_id,'provider@example.invalid',tok)<>gid THEN RAISE EXCEPTION 'Replay changed grant'; END IF;
 IF (SELECT count(*) FROM public.space_permissions WHERE workspace_id=wid AND subject_id=iid AND subject_type='user' AND scope='contribute')<>1 THEN RAISE EXCEPTION 'Incorrect grant'; END IF;
 IF NOT union_engine_lab.eligible(wid,provider_id) THEN RAISE EXCEPTION 'Engine does not recognise consent'; END IF;
 BEGIN
  PERFORM union_collab_candidate.revoke_invitation(outsider,inv); RAISE EXCEPTION 'Outsider revoked';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 PERFORM union_collab_candidate.revoke_invitation(owner_id,inv);
 IF union_engine_lab.eligible(wid,provider_id) THEN RAISE EXCEPTION 'Revoked grant still eligible'; END IF;
 BEGIN
  PERFORM union_collab_candidate.accept_invitation(provider_id,'provider@example.invalid',tok); RAISE EXCEPTION 'Revoked invitation replay';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 expired:=union_collab_candidate.issue_invitation(owner_id,wid,'provider@example.invalid',repeat('b',64),now()+interval '1 day');
 UPDATE public.space_invitations SET expires_at=now()-interval '1 minute' WHERE id=expired;
 BEGIN
  PERFORM union_collab_candidate.accept_invitation(provider_id,'provider@example.invalid',repeat('b',64)); RAISE EXCEPTION 'Expired invitation accepted';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $test$;
SET LOCAL ROLE authenticated;
DO $test$ BEGIN
 BEGIN
  PERFORM union_collab_candidate.issue_invitation('forged',1,'x@example.invalid',repeat('c',64),now()+interval '1 day');
  RAISE EXCEPTION 'Client executed privileged candidate';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $test$;
RESET ROLE;
ROLLBACK;
SELECT 'PASS: owner-only invitation, consent, hashed token, atomic grant, replay, revocation, client denial' AS result;
