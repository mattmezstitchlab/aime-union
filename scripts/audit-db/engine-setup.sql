SET search_path=union_engine_lab,public,pg_catalog;
INSERT INTO provider VALUES ('musicien'),('photographe'),('traiteur');
DO $test$
DECLARE first_id bigint; second_id bigint; again bigint;
BEGIN
 first_id:=request_booking('organisateur','first','Mariage A','2027-06-26 14:00+02','2027-06-26 16:00+02',ARRAY['musicien','photographe']);
 again:=request_booking('organisateur','first','Mariage A','2027-06-26 14:00+02','2027-06-26 16:00+02',ARRAY['photographe','musicien']);
 IF again<>first_id THEN RAISE EXCEPTION 'Replay changed identity'; END IF;
 BEGIN
  PERFORM request_booking('organisateur','first','Changed','2027-06-26 14:00+02','2027-06-26 16:00+02',ARRAY['musicien','photographe']);
  RAISE EXCEPTION 'Idempotency mismatch accepted';
 EXCEPTION WHEN unique_violation THEN NULL; END;
 second_id:=request_booking('organisateur','second','Mariage B','2027-06-26 15:00+02','2027-06-26 17:00+02',ARRAY['musicien','traiteur']);
 BEGIN
  PERFORM accept_booking('intrus',first_id); RAISE EXCEPTION 'Outsider accepted';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 IF accept_booking('photographe',first_id)<>'requested' OR accept_booking('traiteur',second_id)<>'requested' THEN RAISE EXCEPTION 'Confirmed without two consents'; END IF;
 IF EXISTS(SELECT 1 FROM allocation) THEN RAISE EXCEPTION 'Premature allocation'; END IF;
 IF has_schema_privilege('authenticated','union_engine_lab','USAGE') OR has_schema_privilege('anon','union_engine_lab','USAGE') THEN RAISE EXCEPTION 'Lab schema exposed'; END IF;
END $test$;
