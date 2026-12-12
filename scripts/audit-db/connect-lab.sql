-- Disposable integration lab only. No external capture or refund is initiated.
CREATE SCHEMA union_connect_lab;
REVOKE ALL ON SCHEMA union_connect_lab FROM PUBLIC,anon,authenticated;
SET search_path=union_connect_lab,pg_catalog;
CREATE TABLE bundle(
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 owner_id text NOT NULL,request_key text NOT NULL,
 booking_id bigint NOT NULL UNIQUE REFERENCES union_engine_lab.commitment(id),
 resource_id bigint NOT NULL REFERENCES union_stock_lab.resource(id),
 quantity integer NOT NULL CHECK(quantity BETWEEN 1 AND 1000),
 total_cents bigint NOT NULL CHECK(total_cents BETWEEN 1 AND 10000000000),
 stock_id bigint UNIQUE REFERENCES union_stock_lab.engagement(id),
 obligation_id bigint UNIQUE REFERENCES union_pay_lab.obligation(id),
 status text NOT NULL DEFAULT 'requested' CHECK(status IN('requested','confirmed','cancelled')),
 version integer NOT NULL DEFAULT 1,
 UNIQUE(owner_id,request_key),
 CHECK((stock_id IS NULL)=(obligation_id IS NULL)),
 CHECK(status<>'confirmed' OR stock_id IS NOT NULL)
);
CREATE TABLE fact(bundle_id bigint REFERENCES bundle(id),version integer,kind text NOT NULL,actor text NOT NULL,recorded_at timestamptz NOT NULL DEFAULT clock_timestamp(),PRIMARY KEY(bundle_id,version));
CREATE FUNCTION request_bundle(p_owner text,p_key text,p_title text,p_start timestamptz,p_end timestamptz,p_providers text[],p_resource bigint,p_qty integer,p_total bigint) RETURNS bigint LANGUAGE plpgsql SECURITY INVOKER SET search_path=union_connect_lab,pg_catalog AS $fn$
DECLARE bid bigint; b bundle%ROWTYPE;
BEGIN
 IF p_owner IS NULL OR p_owner='' OR p_key IS NULL OR length(p_key) NOT BETWEEN 1 AND 100 OR p_qty IS NULL OR p_qty NOT BETWEEN 1 AND 1000 OR p_total IS NULL OR p_total NOT BETWEEN 1 AND 10000000000 OR p_start IS NULL OR p_end IS NULL OR NOT isfinite(p_start) OR NOT isfinite(p_end) OR p_start<=now() OR p_end<=p_start THEN RAISE EXCEPTION 'Invalid bundle' USING ERRCODE='22023'; END IF;
 IF NOT EXISTS(SELECT 1 FROM union_stock_lab.resource WHERE id=p_resource AND owner_id=p_owner AND 'rent'=ANY(modes)) THEN RAISE EXCEPTION 'Resource forbidden' USING ERRCODE='42501'; END IF;
 bid:=union_engine_lab.request_booking(p_owner,'connect:'||p_key,p_title,p_start,p_end,p_providers);
 INSERT INTO bundle(owner_id,request_key,booking_id,resource_id,quantity,total_cents) VALUES(p_owner,p_key,bid,p_resource,p_qty,p_total) ON CONFLICT(owner_id,request_key) DO NOTHING RETURNING * INTO b;
 IF FOUND THEN INSERT INTO fact(bundle_id,version,kind,actor) VALUES(b.id,1,'bundle.requested',p_owner);
 ELSE
  SELECT * INTO STRICT b FROM bundle WHERE owner_id=p_owner AND request_key=p_key FOR UPDATE;
  IF b.booking_id<>bid OR b.resource_id<>p_resource OR b.quantity<>p_qty OR b.total_cents<>p_total THEN RAISE EXCEPTION 'Bundle replay mismatch' USING ERRCODE='23505'; END IF;
 END IF;
 RETURN b.id;
END $fn$;
CREATE FUNCTION accept_bundle(p_actor text,p_id bigint) RETURNS text LANGUAGE plpgsql SECURITY INVOKER SET search_path=union_connect_lab,pg_catalog AS $fn$
DECLARE b bundle%ROWTYPE; result text; period_range tstzrange; sid bigint; oid bigint;
BEGIN
 SELECT * INTO b FROM bundle WHERE id=p_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 IF NOT EXISTS(SELECT 1 FROM union_engine_lab.participant WHERE commitment_id=b.booking_id AND provider_id=p_actor) THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 IF b.status='cancelled' THEN RAISE EXCEPTION 'Cancelled' USING ERRCODE='55000'; END IF;
 IF b.status='confirmed' THEN RETURN b.status; END IF;
 result:=union_engine_lab.accept_booking(p_actor,b.booking_id);
 IF result='confirmed' THEN
  SELECT period INTO period_range FROM union_engine_lab.commitment WHERE id=b.booking_id;
  sid:=union_stock_lab.allocate(b.owner_id,b.resource_id,'connect:'||b.id,'rent',b.quantity,lower(period_range),upper(period_range));
  INSERT INTO union_pay_lab.obligation(owner_id,reference,kind,total_cents) VALUES(b.owner_id,'connect:'||b.id,'service',b.total_cents) RETURNING id INTO oid;
  UPDATE bundle SET stock_id=sid,obligation_id=oid,status='confirmed',version=version+1 WHERE id=b.id RETURNING * INTO b;
  INSERT INTO fact(bundle_id,version,kind,actor) VALUES(b.id,b.version,'bundle.confirmed',p_actor);
 END IF;
 RETURN b.status;
END $fn$;
CREATE FUNCTION capture_bundle(p_owner text,p_id bigint,p_ref text,p_amount bigint) RETURNS bigint LANGUAGE plpgsql SECURITY INVOKER SET search_path=union_connect_lab,pg_catalog AS $fn$
DECLARE b bundle%ROWTYPE;
BEGIN
 SELECT * INTO b FROM bundle WHERE id=p_id AND owner_id=p_owner FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 IF b.status<>'confirmed' THEN RAISE EXCEPTION 'Bundle not payable' USING ERRCODE='55000'; END IF;
 RETURN union_pay_lab.capture(p_owner,b.obligation_id,p_ref,p_amount);
END $fn$;
CREATE FUNCTION cancel_bundle(p_owner text,p_id bigint,p_version integer) RETURNS text LANGUAGE plpgsql SECURITY INVOKER SET search_path=union_connect_lab,pg_catalog AS $fn$
DECLARE b bundle%ROWTYPE; booking_version integer; stock_version integer; net bigint;
BEGIN
 SELECT * INTO b FROM bundle WHERE id=p_id AND owner_id=p_owner FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 IF b.status='cancelled' THEN RETURN b.status; END IF;
 IF b.version IS DISTINCT FROM p_version THEN RAISE EXCEPTION 'Version conflict' USING ERRCODE='40001'; END IF;
 IF b.obligation_id IS NOT NULL THEN
  PERFORM 1 FROM union_pay_lab.obligation WHERE id=b.obligation_id FOR UPDATE;
  net:=(union_pay_lab.balance(p_owner,b.obligation_id)->>'net_cents')::bigint;
  IF net<>0 THEN RAISE EXCEPTION 'Refund reconciliation required' USING ERRCODE='55000'; END IF;
 END IF;
 SELECT version INTO booking_version FROM union_engine_lab.commitment WHERE id=b.booking_id;
 PERFORM union_engine_lab.cancel_booking(p_owner,b.booking_id,booking_version);
 IF b.stock_id IS NOT NULL THEN
  SELECT version INTO stock_version FROM union_stock_lab.engagement WHERE id=b.stock_id;
  PERFORM union_stock_lab.transition(p_owner,b.stock_id,stock_version,'cancel');
 END IF;
 UPDATE bundle SET status='cancelled',version=version+1 WHERE id=b.id RETURNING * INTO b;
 INSERT INTO fact(bundle_id,version,kind,actor) VALUES(b.id,b.version,'bundle.cancelled',p_owner);
 RETURN b.status;
END $fn$;
CREATE FUNCTION summary(p_owner text,p_id bigint) RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path=union_connect_lab,pg_catalog AS $fn$
DECLARE b bundle%ROWTYPE; financial jsonb; booking_status text; stock_status text;
BEGIN
 SELECT * INTO b FROM bundle WHERE id=p_id AND owner_id=p_owner;
 IF NOT FOUND THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 SELECT status INTO booking_status FROM union_engine_lab.commitment WHERE id=b.booking_id;
 IF b.stock_id IS NOT NULL THEN SELECT status INTO stock_status FROM union_stock_lab.engagement WHERE id=b.stock_id; END IF;
 IF b.obligation_id IS NOT NULL THEN financial:=union_pay_lab.balance(p_owner,b.obligation_id); END IF;
 RETURN jsonb_build_object('id',b.id,'status',b.status,'version',b.version,'booking_status',booking_status,'stock_status',stock_status,'financial',financial,'payable',b.status='confirmed');
END $fn$;
REVOKE ALL ON ALL TABLES IN SCHEMA union_connect_lab FROM PUBLIC,anon,authenticated;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA union_connect_lab FROM PUBLIC,anon,authenticated;
REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA union_connect_lab FROM PUBLIC,anon,authenticated;
RESET search_path;
