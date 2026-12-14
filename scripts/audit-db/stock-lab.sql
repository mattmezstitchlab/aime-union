-- Disposable laboratory only. Each physical unit is shared by all usage modes.
CREATE EXTENSION IF NOT EXISTS btree_gist;
CREATE SCHEMA union_stock_lab;
REVOKE ALL ON SCHEMA union_stock_lab FROM PUBLIC,anon,authenticated;
SET search_path=union_stock_lab,public,pg_catalog;
CREATE TABLE resource(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,owner_id text NOT NULL,title text NOT NULL,modes text[] NOT NULL CHECK(cardinality(modes)>0));
CREATE TABLE unit(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,resource_id bigint NOT NULL REFERENCES resource(id),UNIQUE(resource_id,id));
CREATE TABLE engagement(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,resource_id bigint NOT NULL REFERENCES resource(id),actor text NOT NULL,request_key text NOT NULL,mode text NOT NULL CHECK(mode IN('sell','rent','lend','donate','repair','share')),quantity integer NOT NULL CHECK(quantity>0),period tstzrange NOT NULL,status text NOT NULL DEFAULT 'confirmed' CHECK(status IN('confirmed','cancelled','completed')),version integer NOT NULL DEFAULT 1,UNIQUE(actor,request_key),UNIQUE(resource_id,id));
CREATE TABLE allocation(engagement_id bigint NOT NULL,resource_id bigint NOT NULL,unit_id bigint NOT NULL,period tstzrange NOT NULL,active boolean NOT NULL DEFAULT true,PRIMARY KEY(engagement_id,unit_id),FOREIGN KEY(resource_id,engagement_id) REFERENCES engagement(resource_id,id),FOREIGN KEY(resource_id,unit_id) REFERENCES unit(resource_id,id),EXCLUDE USING gist(unit_id WITH =,period WITH &&) WHERE(active));
CREATE TABLE fact(engagement_id bigint REFERENCES engagement(id),version integer,kind text NOT NULL,actor text NOT NULL,recorded_at timestamptz NOT NULL DEFAULT now(),PRIMARY KEY(engagement_id,version));
CREATE FUNCTION allocate(p_actor text,p_resource bigint,p_key text,p_mode text,p_quantity integer,p_start timestamptz,p_end timestamptz) RETURNS bigint LANGUAGE plpgsql SECURITY INVOKER SET search_path=union_stock_lab,public,pg_catalog AS $fn$
DECLARE r resource%ROWTYPE; old engagement%ROWTYPE; window_range tstzrange; chosen bigint[]; eid bigint;
BEGIN
 IF p_actor IS NULL OR p_key IS NULL OR length(p_key) NOT BETWEEN 1 AND 128 OR p_quantity IS NULL OR p_quantity NOT BETWEEN 1 AND 1000 OR p_start IS NULL OR NOT isfinite(p_start) OR p_mode IS NULL THEN RAISE EXCEPTION 'Invalid allocation' USING ERRCODE='22023'; END IF;
 IF p_mode IN('sell','donate') THEN
  IF p_end IS NOT NULL THEN RAISE EXCEPTION 'Permanent transfer must be open ended' USING ERRCODE='22023'; END IF;
 ELSE
  IF p_end IS NULL OR NOT isfinite(p_end) OR p_end<=p_start THEN RAISE EXCEPTION 'Invalid time interval' USING ERRCODE='22023'; END IF;
 END IF;
 window_range:=tstzrange(p_start,p_end,'[)');
 SELECT * INTO r FROM resource WHERE id=p_resource FOR UPDATE;
 IF NOT FOUND OR r.owner_id<>p_actor THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 IF NOT (p_mode=ANY(r.modes)) OR p_mode NOT IN('sell','rent','lend','donate','repair','share') THEN RAISE EXCEPTION 'Invalid mode' USING ERRCODE='22023'; END IF;
 SELECT * INTO old FROM engagement WHERE actor=p_actor AND request_key=p_key;
 IF FOUND THEN
  IF old.resource_id<>p_resource OR old.mode<>p_mode OR old.quantity<>p_quantity OR old.period<>window_range THEN RAISE EXCEPTION 'Idempotency mismatch' USING ERRCODE='23505'; END IF;
  RETURN old.id;
 END IF;
 IF p_start<now() THEN RAISE EXCEPTION 'Start is past' USING ERRCODE='22023'; END IF;
 SELECT array_agg(x.id ORDER BY x.id) INTO chosen FROM (SELECT u.id FROM unit u WHERE u.resource_id=p_resource AND NOT EXISTS(SELECT 1 FROM allocation a WHERE a.unit_id=u.id AND a.active AND a.period&&window_range) ORDER BY u.id LIMIT p_quantity) x;
 IF cardinality(chosen) IS DISTINCT FROM p_quantity THEN RAISE EXCEPTION 'Stock capacity conflict' USING ERRCODE='23P01'; END IF;
 INSERT INTO engagement(resource_id,actor,request_key,mode,quantity,period) VALUES(p_resource,p_actor,p_key,p_mode,p_quantity,window_range) RETURNING id INTO eid;
 INSERT INTO allocation(engagement_id,resource_id,unit_id,period) SELECT eid,p_resource,x,window_range FROM unnest(chosen) x;
 INSERT INTO fact(engagement_id,version,kind,actor) VALUES(eid,1,'resource.allocated',p_actor);
 RETURN eid;
END $fn$;
CREATE FUNCTION transition(p_actor text,p_id bigint,p_expected integer,p_action text) RETURNS text LANGUAGE plpgsql SECURITY INVOKER SET search_path=union_stock_lab,public,pg_catalog AS $fn$
DECLARE e engagement%ROWTYPE; next_status text; rid bigint;
BEGIN
 SELECT resource_id INTO rid FROM engagement WHERE id=p_id;
 IF NOT FOUND THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 PERFORM 1 FROM resource WHERE id=rid AND owner_id=p_actor FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 SELECT * INTO e FROM engagement WHERE id=p_id FOR UPDATE;
 IF p_action='cancel' THEN next_status:='cancelled'; ELSIF p_action='complete' THEN next_status:='completed'; ELSE RAISE EXCEPTION 'Invalid action' USING ERRCODE='22023'; END IF;
 IF e.status=next_status THEN RETURN e.status; END IF;
 IF e.status<>'confirmed' OR e.version IS DISTINCT FROM p_expected THEN RAISE EXCEPTION 'State conflict' USING ERRCODE='40001'; END IF;
 IF p_action='complete' AND ((e.mode IN('sell','donate') AND lower(e.period)>now()) OR (e.mode NOT IN('sell','donate') AND upper(e.period)>now())) THEN RAISE EXCEPTION 'Too early' USING ERRCODE='55000'; END IF;
 IF p_action='cancel' AND lower(e.period)<=now() THEN RAISE EXCEPTION 'Already started' USING ERRCODE='55000'; END IF;
 IF p_action='cancel' THEN UPDATE allocation SET active=false WHERE engagement_id=p_id; END IF;
 UPDATE engagement SET status=next_status,version=version+1 WHERE id=p_id;
 INSERT INTO fact VALUES(p_id,e.version+1,'resource.'||next_status,p_actor,now());
 RETURN next_status;
END $fn$;
REVOKE ALL ON ALL TABLES IN SCHEMA union_stock_lab FROM PUBLIC,anon,authenticated;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA union_stock_lab FROM PUBLIC,anon,authenticated;
REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA union_stock_lab FROM PUBLIC,anon,authenticated;
RESET search_path;
