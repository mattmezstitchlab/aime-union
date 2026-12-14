-- Test laboratory only: no money movements, no provider connection, no legal invoices.
CREATE SCHEMA union_pay_lab;
REVOKE ALL ON SCHEMA union_pay_lab FROM PUBLIC,anon,authenticated;
SET search_path=union_pay_lab,public,pg_catalog;
CREATE TABLE obligation(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,owner_id text NOT NULL,reference text NOT NULL,kind text NOT NULL CHECK(kind IN('service','sale','rent')),total_cents bigint NOT NULL CHECK(total_cents BETWEEN 1 AND 10000000000),currency text NOT NULL DEFAULT 'EUR' CHECK(currency='EUR'),UNIQUE(owner_id,reference));
CREATE TABLE payment(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,obligation_id bigint NOT NULL REFERENCES obligation(id),provider_reference text NOT NULL UNIQUE,amount_cents bigint NOT NULL CHECK(amount_cents>0));
CREATE TABLE refund(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,payment_id bigint NOT NULL REFERENCES payment(id),provider_reference text NOT NULL UNIQUE,amount_cents bigint NOT NULL CHECK(amount_cents>0));
CREATE TABLE posting(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,obligation_id bigint NOT NULL REFERENCES obligation(id),kind text NOT NULL CHECK(kind IN('capture','refund')),external_ref text NOT NULL,amount_cents bigint NOT NULL CHECK(amount_cents>0),recorded_at timestamptz NOT NULL DEFAULT now(),UNIQUE(kind,external_ref));
-- Equal and opposite entries generated from a single immutable operation in the trusted lab.
CREATE VIEW ledger AS SELECT id AS posting_id,obligation_id,'provider_clearing'::text AS account,CASE WHEN kind='capture' THEN amount_cents ELSE -amount_cents END AS signed_cents FROM posting
 UNION ALL SELECT id,obligation_id,'customer_settlement',CASE WHEN kind='capture' THEN -amount_cents ELSE amount_cents END FROM posting;
CREATE FUNCTION capture(p_actor text,p_obligation bigint,p_ref text,p_amount bigint) RETURNS bigint LANGUAGE plpgsql SECURITY INVOKER SET search_path=union_pay_lab,public,pg_catalog AS $fn$
DECLARE o obligation%ROWTYPE; existing payment%ROWTYPE; pid bigint; paid bigint; returned bigint;
BEGIN
 IF p_actor IS NULL OR p_ref IS NULL OR length(p_ref) NOT BETWEEN 1 AND 128 OR p_amount IS NULL OR p_amount<=0 THEN RAISE EXCEPTION 'Invalid capture' USING ERRCODE='22023'; END IF;
 SELECT * INTO o FROM obligation WHERE id=p_obligation AND owner_id=p_actor FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 SELECT * INTO existing FROM payment WHERE provider_reference=p_ref;
 IF FOUND THEN
  IF existing.obligation_id<>p_obligation OR existing.amount_cents<>p_amount THEN RAISE EXCEPTION 'Idempotency mismatch' USING ERRCODE='23505'; END IF;
  RETURN existing.id;
 END IF;
 SELECT coalesce(sum(amount_cents),0) INTO paid FROM payment WHERE obligation_id=p_obligation;
 SELECT coalesce(sum(r.amount_cents),0) INTO returned FROM refund r JOIN payment p ON p.id=r.payment_id WHERE p.obligation_id=p_obligation;
 IF p_amount>o.total_cents-paid+returned THEN RAISE EXCEPTION 'Outstanding balance conflict' USING ERRCODE='23514'; END IF;
 INSERT INTO payment(obligation_id,provider_reference,amount_cents) VALUES(p_obligation,p_ref,p_amount) RETURNING id INTO pid;
 INSERT INTO posting(obligation_id,kind,external_ref,amount_cents) VALUES(p_obligation,'capture',p_ref,p_amount);
 RETURN pid;
END $fn$;
CREATE FUNCTION record_refund(p_actor text,p_payment bigint,p_ref text,p_amount bigint) RETURNS bigint LANGUAGE plpgsql SECURITY INVOKER SET search_path=union_pay_lab,public,pg_catalog AS $fn$
DECLARE p payment%ROWTYPE; o obligation%ROWTYPE; existing refund%ROWTYPE; rid bigint; returned bigint;
BEGIN
 IF p_actor IS NULL OR p_ref IS NULL OR length(p_ref) NOT BETWEEN 1 AND 128 OR p_amount IS NULL OR p_amount<=0 THEN RAISE EXCEPTION 'Invalid refund' USING ERRCODE='22023'; END IF;
 SELECT * INTO p FROM payment WHERE id=p_payment;
 IF NOT FOUND THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 SELECT * INTO o FROM obligation WHERE id=p.obligation_id AND owner_id=p_actor FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 SELECT * INTO existing FROM refund WHERE provider_reference=p_ref;
 IF FOUND THEN
  IF existing.payment_id<>p_payment OR existing.amount_cents<>p_amount THEN RAISE EXCEPTION 'Idempotency mismatch' USING ERRCODE='23505'; END IF;
  RETURN existing.id;
 END IF;
 SELECT coalesce(sum(amount_cents),0) INTO returned FROM refund WHERE payment_id=p_payment;
 IF p_amount>p.amount_cents-returned THEN RAISE EXCEPTION 'Refund amount conflict' USING ERRCODE='23514'; END IF;
 INSERT INTO refund(payment_id,provider_reference,amount_cents) VALUES(p_payment,p_ref,p_amount) RETURNING id INTO rid;
 INSERT INTO posting(obligation_id,kind,external_ref,amount_cents) VALUES(o.id,'refund',p_ref,p_amount);
 RETURN rid;
END $fn$;
CREATE FUNCTION balance(p_actor text,p_obligation bigint) RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path=union_pay_lab,public,pg_catalog AS $fn$
DECLARE o obligation%ROWTYPE; captured bigint; refunded bigint; net bigint;
BEGIN
 SELECT * INTO o FROM obligation WHERE id=p_obligation AND owner_id=p_actor;
 IF NOT FOUND THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 SELECT coalesce(sum(amount_cents) FILTER(WHERE kind='capture'),0),coalesce(sum(amount_cents) FILTER(WHERE kind='refund'),0) INTO captured,refunded FROM posting WHERE obligation_id=o.id;
 net:=captured-refunded;
 RETURN jsonb_build_object('total_cents',o.total_cents,'captured_cents',captured,'refunded_cents',refunded,'net_cents',net,'outstanding_cents',o.total_cents-net,'currency',o.currency,'status',CASE WHEN net=o.total_cents THEN 'paid' WHEN net=0 THEN 'unpaid' ELSE 'partial' END);
END $fn$;
REVOKE ALL ON ALL TABLES IN SCHEMA union_pay_lab FROM PUBLIC,anon,authenticated;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA union_pay_lab FROM PUBLIC,anon,authenticated;
REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA union_pay_lab FROM PUBLIC,anon,authenticated;
RESET search_path;
