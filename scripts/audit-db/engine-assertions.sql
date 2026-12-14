SET search_path=union_engine_lab,public,pg_catalog;
DO $test$
DECLARE win commitment%ROWTYPE; lose commitment%ROWTYPE; next_id bigint;
BEGIN
 IF (SELECT count(*) FROM commitment WHERE status='confirmed')<>1 THEN RAISE EXCEPTION 'Expected exactly one confirmed'; END IF;
 SELECT * INTO STRICT win FROM commitment WHERE status='confirmed';
 SELECT * INTO STRICT lose FROM commitment WHERE status='requested';
 IF (SELECT count(*) FROM agenda_projection)<>2 OR (SELECT count(*) FROM allocation WHERE commitment_id=lose.id)<>0 OR EXISTS(SELECT 1 FROM participant WHERE commitment_id=lose.id AND provider_id='musicien' AND accepted) THEN RAISE EXCEPTION 'Partial commit or bad agenda projection'; END IF;
 IF (SELECT count(*) FROM fact WHERE commitment_id=win.id)<>4 OR (SELECT count(*) FROM fact WHERE commitment_id=lose.id)<>2 THEN RAISE EXCEPTION 'Fact rollback incorrect'; END IF;
 IF accept_booking('musicien',win.id)<>'confirmed' OR (SELECT version FROM commitment WHERE id=win.id)<>win.version THEN RAISE EXCEPTION 'Acceptance not idempotent'; END IF;
 BEGIN
  PERFORM cancel_booking('intrus',win.id,win.version); RAISE EXCEPTION 'Outsider cancellation allowed';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN
  PERFORM cancel_booking('organisateur',win.id,win.version-1); RAISE EXCEPTION 'Stale cancellation allowed';
 EXCEPTION WHEN serialization_failure THEN NULL; END;
 -- Adjacent intervals do not overlap.
 next_id:=request_booking('organisateur','adjacent','Adjacent',upper(win.period),upper(win.period)+interval '1 hour',ARRAY['musicien','photographe']);
 PERFORM accept_booking('photographe',next_id);
 IF accept_booking('musicien',next_id)<>'confirmed' THEN RAISE EXCEPTION 'Adjacent booking rejected'; END IF;
 PERFORM cancel_booking('organisateur',next_id,(SELECT version FROM commitment WHERE id=next_id));
 IF cancel_booking('organisateur',win.id,win.version)<>'cancelled' THEN RAISE EXCEPTION 'Cancellation failed'; END IF;
 IF cancel_booking('organisateur',win.id,win.version)<>'cancelled' OR EXISTS(SELECT 1 FROM agenda_projection) THEN RAISE EXCEPTION 'Cancellation replay/projection failed'; END IF;
 IF accept_booking('musicien',lose.id)<>'confirmed' THEN RAISE EXCEPTION 'Capacity not reusable'; END IF;
 IF (SELECT count(*) FROM agenda_projection)<>2 THEN RAISE EXCEPTION 'Agenda not rebuilt after reuse'; END IF;
END $test$;
SELECT 'PASS: atomic two-provider confirmation, concurrency, consent, idempotency, cancellation and agenda projection' AS result;
