-- EXPERIMENT ONLY: run on the disposable audit database, not on hosted Supabase.
-- The actor is supplied by the trusted test harness. No application role gets access.
CREATE EXTENSION IF NOT EXISTS btree_gist;
CREATE SCHEMA union_engine_lab;
REVOKE ALL ON SCHEMA union_engine_lab FROM PUBLIC, anon, authenticated;
SET search_path = union_engine_lab, public, pg_catalog;
CREATE TABLE provider (
 id text PRIMARY KEY
);
CREATE TABLE commitment (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 coordinator text NOT NULL,
 request_key text NOT NULL,
 title text NOT NULL CHECK (length(title) BETWEEN 1 AND 160),
 period tstzrange NOT NULL CHECK (NOT isempty(period) AND NOT lower_inf(period) AND NOT upper_inf(period) AND lower_inc(period) AND NOT upper_inc(period)),
 status text NOT NULL DEFAULT 'requested' CHECK (status IN ('requested','confirmed','cancelled')),
 version integer NOT NULL DEFAULT 1,
 UNIQUE(coordinator,request_key)
);
CREATE TABLE participant (
 commitment_id bigint REFERENCES commitment(id) NOT NULL,
 provider_id text REFERENCES provider(id) NOT NULL,
 accepted boolean NOT NULL DEFAULT false,
 PRIMARY KEY(commitment_id,provider_id)
);
CREATE TABLE allocation (
 commitment_id bigint NOT NULL,
 provider_id text NOT NULL,
 period tstzrange NOT NULL,
 active boolean NOT NULL DEFAULT true,
 PRIMARY KEY(commitment_id,provider_id),
 FOREIGN KEY(commitment_id,provider_id) REFERENCES participant(commitment_id,provider_id),
 EXCLUDE USING gist (provider_id WITH =, period WITH &&) WHERE (active)
);
CREATE TABLE fact (
 commitment_id bigint REFERENCES commitment(id) NOT NULL,
 version integer NOT NULL,
 kind text NOT NULL,
 actor text NOT NULL,
 recorded_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 PRIMARY KEY(commitment_id,version)
);
-- All functions are security invoker. Calls only from the isolated trusted harness.
CREATE FUNCTION request_booking(p_actor text,p_key text,p_title text,p_start timestamptz,p_end timestamptz,p_providers text[])
RETURNS bigint LANGUAGE plpgsql SECURITY INVOKER SET search_path=union_engine_lab,public,pg_catalog AS $fn$
DECLARE c commitment%ROWTYPE; ids text[];
BEGIN
 IF p_actor IS NULL OR p_actor='' OR p_key IS NULL OR p_key='' OR p_start IS NULL OR p_end IS NULL OR p_start>=p_end OR p_providers IS NULL OR cardinality(p_providers)<>2 OR p_providers[1] IS NULL OR p_providers[2] IS NULL OR p_providers[1]=p_providers[2] THEN RAISE EXCEPTION 'Invalid request' USING ERRCODE='22023'; END IF;
 SELECT array_agg(x ORDER BY x) INTO ids FROM unnest(p_providers) x;
 INSERT INTO commitment(coordinator,request_key,title,period) VALUES(p_actor,p_key,p_title,tstzrange(p_start,p_end,'[)'))
 ON CONFLICT(coordinator,request_key) DO NOTHING RETURNING * INTO c;
 IF FOUND THEN
   INSERT INTO participant(commitment_id,provider_id) SELECT c.id,x FROM unnest(ids) x;
   INSERT INTO fact VALUES(c.id,1,'booking.requested',p_actor,clock_timestamp());
 ELSE
   SELECT * INTO STRICT c FROM commitment WHERE coordinator=p_actor AND request_key=p_key FOR UPDATE;
   IF c.title IS DISTINCT FROM p_title OR c.period IS DISTINCT FROM tstzrange(p_start,p_end,'[)') OR ids IS DISTINCT FROM (SELECT array_agg(provider_id ORDER BY provider_id) FROM participant WHERE commitment_id=c.id) THEN RAISE EXCEPTION 'Idempotency payload mismatch' USING ERRCODE='23505'; END IF;
 END IF;
 RETURN c.id;
END $fn$;
CREATE FUNCTION accept_booking(p_actor text,p_id bigint) RETURNS text
LANGUAGE plpgsql SECURITY INVOKER SET search_path=union_engine_lab,public,pg_catalog AS $fn$
DECLARE c commitment%ROWTYPE; accepted_before boolean;
BEGIN
 SELECT * INTO c FROM commitment WHERE id=p_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Not found' USING ERRCODE='42501'; END IF;
 SELECT accepted INTO accepted_before FROM participant WHERE commitment_id=p_id AND provider_id=p_actor;
 IF NOT FOUND THEN RAISE EXCEPTION 'Not a participant' USING ERRCODE='42501'; END IF;
 IF c.status='cancelled' THEN RAISE EXCEPTION 'Cancelled' USING ERRCODE='55000'; END IF;
 IF accepted_before THEN RETURN c.status; END IF;
 UPDATE participant SET accepted=true WHERE commitment_id=p_id AND provider_id=p_actor;
 UPDATE commitment SET version=version+1 WHERE id=p_id RETURNING * INTO c;
 INSERT INTO fact VALUES(c.id,c.version,'participant.accepted',p_actor,clock_timestamp());
 IF NOT EXISTS(SELECT 1 FROM participant WHERE commitment_id=p_id AND NOT accepted) THEN
   -- All providers locked in deterministic order. Constraint remains the final arbiter.
   PERFORM p.id FROM provider p JOIN participant pp ON pp.provider_id=p.id WHERE pp.commitment_id=p_id ORDER BY p.id FOR UPDATE OF p;
   INSERT INTO allocation(commitment_id,provider_id,period) SELECT p_id,provider_id,c.period FROM participant WHERE commitment_id=p_id ORDER BY provider_id;
   UPDATE commitment SET status='confirmed',version=version+1 WHERE id=p_id RETURNING * INTO c;
   INSERT INTO fact VALUES(c.id,c.version,'booking.confirmed',p_actor,clock_timestamp());
 END IF;
 RETURN c.status;
END $fn$;
CREATE FUNCTION cancel_booking(p_actor text,p_id bigint,p_expected integer) RETURNS text
LANGUAGE plpgsql SECURITY INVOKER SET search_path=union_engine_lab,public,pg_catalog AS $fn$
DECLARE c commitment%ROWTYPE;
BEGIN
 SELECT * INTO c FROM commitment WHERE id=p_id FOR UPDATE;
 IF NOT FOUND OR (c.coordinator IS DISTINCT FROM p_actor AND NOT EXISTS(SELECT 1 FROM participant WHERE commitment_id=p_id AND provider_id=p_actor)) THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 IF c.status='cancelled' THEN RETURN c.status; END IF;
 IF c.version IS DISTINCT FROM p_expected THEN RAISE EXCEPTION 'Version conflict' USING ERRCODE='40001'; END IF;
 UPDATE allocation SET active=false WHERE commitment_id=p_id AND active;
 UPDATE commitment SET status='cancelled',version=version+1 WHERE id=p_id RETURNING * INTO c;
 INSERT INTO fact VALUES(c.id,c.version,'booking.cancelled',p_actor,clock_timestamp());
 RETURN c.status;
END $fn$;
-- Read-only application projection, not the existing agenda_entries table.
CREATE VIEW agenda_projection WITH (security_invoker=true) AS
 SELECT a.provider_id,a.commitment_id,c.title,lower(a.period) AS starts_at,upper(a.period) AS ends_at
 FROM allocation a JOIN commitment c ON c.id=a.commitment_id WHERE a.active AND c.status='confirmed';
REVOKE ALL ON ALL TABLES IN SCHEMA union_engine_lab FROM PUBLIC, anon, authenticated;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA union_engine_lab FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA union_engine_lab FROM PUBLIC, anon, authenticated;
RESET search_path;
