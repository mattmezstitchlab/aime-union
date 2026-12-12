SET search_path=union_engine_lab,public,pg_catalog;
DO $test$
DECLARE owner_id text:='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'; u1 text:='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'; u2 text:='cccccccc-cccc-4ccc-8ccc-cccccccccccc'; outsider text:='dddddddd-dddd-4ddd-8ddd-dddddddddddd'; wid integer; w1 integer; w2 integer; i1 integer; i2 integer; o1 integer; o2 integer; cid bigint; block_id integer; st timestamptz:=date_trunc('hour',now()+interval '2 days'); en timestamptz:=st+interval '1 hour';
BEGIN
 INSERT INTO public.identities(user_id,display_name) VALUES(owner_id,'Coordinator'),(outsider,'Outsider');
 INSERT INTO public.identities(user_id,display_name) VALUES(u1,'Provider A') RETURNING id INTO i1;
 INSERT INTO public.identities(user_id,display_name) VALUES(u2,'Provider B') RETURNING id INTO i2;
 INSERT INTO public.workspaces(owner_user_id,slug,title) VALUES(owner_id,'bridge-coordinator','Coordinator') RETURNING id INTO wid;
 INSERT INTO public.workspaces(owner_user_id,slug,title) VALUES(u1,'bridge-a','A') RETURNING id INTO w1;
 INSERT INTO public.workspaces(owner_user_id,slug,title) VALUES(u2,'bridge-b','B') RETURNING id INTO w2;
 INSERT INTO public.space_permissions(workspace_id,subject_type,subject_id,scope) VALUES(wid,'user',i1,'contribute'),(wid,'user',i2,'contribute');
 INSERT INTO public.publications(workspace_id,kind,title,visibility,content) VALUES(w1,'booking-offer','A','private','{"version":1,"offer":{"title":"A","duration":60,"pricing":"free","priceCents":0}}') RETURNING id INTO o1;
 INSERT INTO public.publications(workspace_id,kind,title,visibility,content) VALUES(w2,'booking-offer','B','private','{"version":1,"offer":{"title":"B","duration":60,"pricing":"free","priceCents":0}}') RETURNING id INTO o2;
 PERFORM set_config('request.jwt.claim.sub',outsider,true);
 BEGIN
  PERFORM request_account(wid,'forbidden','Other',st,en,ARRAY[i1,i2]); RAISE EXCEPTION 'Outsider created booking';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 PERFORM set_config('request.jwt.claim.sub',owner_id,true);
 cid:=request_account(wid,'bridge-1','Shared event',st,en,ARRAY[i1,i2]);
 PERFORM set_config('request.jwt.claim.sub',u1,true);
 BEGIN
  PERFORM accept_account(cid,o2); RAISE EXCEPTION 'Foreign offer accepted';
 EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
 IF accept_account(cid,o1)<>'requested' THEN RAISE EXCEPTION 'Premature confirmation'; END IF;
 INSERT INTO public.agenda_entries(subject_user_id,title,starts_at,ends_at) VALUES(u2,'Private block',st,NULL) RETURNING id INTO block_id;
 PERFORM set_config('request.jwt.claim.sub',u2,true);
 BEGIN
  PERFORM accept_account(cid,o2); RAISE EXCEPTION 'Ignored private block';
 EXCEPTION WHEN exclusion_violation THEN NULL; END;
 DELETE FROM public.agenda_entries WHERE id=block_id;
 UPDATE public.space_permissions SET expires_at=now()-interval '1 second' WHERE workspace_id=wid AND subject_id=i1;
 BEGIN
  PERFORM accept_account(cid,o2); RAISE EXCEPTION 'Expired grant ignored';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 UPDATE public.space_permissions SET expires_at=NULL WHERE workspace_id=wid AND subject_id=i1;
 IF accept_account(cid,o2)<>'confirmed' THEN RAISE EXCEPTION 'Not confirmed'; END IF;
 IF (SELECT count(*) FROM my_account_agenda() WHERE source='collective' AND source_id=cid)<>1 THEN RAISE EXCEPTION 'Provider B agenda missing'; END IF;
 PERFORM set_config('request.jwt.claim.sub',u1,true);
 IF (SELECT count(*) FROM my_account_agenda() WHERE source='collective' AND source_id=cid)<>1 THEN RAISE EXCEPTION 'Provider A agenda missing'; END IF;
 BEGIN
  INSERT INTO public.agenda_entries(subject_user_id,title,starts_at,ends_at) VALUES(u1,'Overlap',st,en); RAISE EXCEPTION 'Manual overlap allowed';
 EXCEPTION WHEN exclusion_violation THEN NULL; END;
 PERFORM set_config('request.jwt.claim.sub',outsider,true);
 IF EXISTS(SELECT 1 FROM my_account_agenda() WHERE source_id=cid) THEN RAISE EXCEPTION 'Outsider sees agenda'; END IF;
 PERFORM set_config('request.jwt.claim.sub',owner_id,true);
 PERFORM cancel_account(cid,(SELECT version FROM commitment WHERE id=cid));
 PERFORM set_config('request.jwt.claim.sub',u1,true);
 IF EXISTS(SELECT 1 FROM my_account_agenda() WHERE source='collective' AND source_id=cid) THEN RAISE EXCEPTION 'Cancelled still visible'; END IF;
 INSERT INTO public.agenda_entries(subject_user_id,title,starts_at,ends_at) VALUES(u1,'Released capacity',st,en);
END $test$;
SELECT 'PASS: existing identities, expiring grants, owned offers, private blocks and agenda projection' AS result;
