BEGIN;
DO $$
DECLARE actor text:='ac000000-0000-4000-8000-000000000001'; w integer; o integer; a integer; st timestamptz:=date_trunc('hour',now()+interval '10 days');
BEGIN
 INSERT INTO public.workspaces(owner_user_id,slug,title) VALUES(actor,'atomic-private-test','Atomic') RETURNING id INTO w;
 INSERT INTO public.publications(workspace_id,kind,title,visibility,content) VALUES(w,'booking-offer','Test','private','{"version":1,"offer":{"title":"Test","duration":60}}') RETURNING id INTO o;
 PERFORM set_config('request.jwt.claim.sub',actor,true);
 a:=public.union_plan_private(w,o,st,st+interval '1 hour');
 IF a IS NULL THEN RAISE EXCEPTION 'Missing appointment'; END IF;
 BEGIN
  PERFORM public.union_plan_private(w,o,st,st+interval '1 hour');
  RAISE EXCEPTION 'Duplicate admitted';
 EXCEPTION WHEN exclusion_violation THEN NULL; END;
 BEGIN
  INSERT INTO public.agenda_entries(subject_user_id,title,starts_at,ends_at) VALUES(actor,'Conflict',st,st+interval '30 minutes');
  RAISE EXCEPTION 'Manual conflict admitted';
 EXCEPTION WHEN exclusion_violation THEN NULL; END;
 PERFORM public.union_plan_private(w,o,st+interval '1 hour',st+interval '2 hours');
 PERFORM set_config('request.jwt.claim.sub','ac000000-0000-4000-8000-000000000002',true);
 BEGIN
  PERFORM public.union_plan_private(w,o,st+interval '3 hours',st+interval '4 hours');
  RAISE EXCEPTION 'Foreign offer admitted';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
ROLLBACK;
SELECT 'PASS private atomic admission, adjacency, manual conflict, foreign denial';
