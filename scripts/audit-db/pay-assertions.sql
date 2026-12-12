DO $fn$
DECLARE p union_pay_lab.payment%ROWTYPE; rid bigint; b jsonb;
BEGIN
 IF (SELECT count(*) FROM union_pay_lab.payment)<>1 OR (SELECT count(*) FROM union_pay_lab.posting)<>1 THEN RAISE EXCEPTION 'Partial or duplicate capture'; END IF;
 SELECT * INTO p FROM union_pay_lab.payment WHERE obligation_id=1;
 IF union_pay_lab.capture('owner',1,p.provider_reference,7000)<>p.id THEN RAISE EXCEPTION 'Replay failed'; END IF;
 BEGIN PERFORM union_pay_lab.capture('owner',1,p.provider_reference,6000); RAISE EXCEPTION 'Mismatch accepted'; EXCEPTION WHEN unique_violation THEN NULL; END;
 BEGIN PERFORM union_pay_lab.capture('outsider',1,'foreign',1); RAISE EXCEPTION 'Unauthorized capture'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 PERFORM union_pay_lab.capture('owner',1,'balance',3000);
 b:=union_pay_lab.balance('owner',1);
 IF b->>'status'<>'paid' OR (b->>'outstanding_cents')::bigint<>0 THEN RAISE EXCEPTION 'Paid projection wrong'; END IF;
 rid:=union_pay_lab.record_refund('owner',p.id,'refund-a',2000);
 IF union_pay_lab.record_refund('owner',p.id,'refund-a',2000)<>rid THEN RAISE EXCEPTION 'Refund replay failed'; END IF;
 BEGIN PERFORM union_pay_lab.record_refund('owner',p.id,'over-refund',5001); RAISE EXCEPTION 'Excess refund accepted'; EXCEPTION WHEN check_violation THEN NULL; END;
 BEGIN PERFORM union_pay_lab.record_refund('outsider',p.id,'foreign-refund',1); RAISE EXCEPTION 'Unauthorized refund'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 b:=union_pay_lab.balance('owner',1);
 IF b->>'status'<>'partial' OR (b->>'net_cents')::bigint<>8000 OR (b->>'outstanding_cents')::bigint<>2000 THEN RAISE EXCEPTION 'Refund projection wrong'; END IF;
 IF EXISTS(SELECT 1 FROM union_pay_lab.ledger GROUP BY posting_id HAVING sum(signed_cents)<>0 OR count(*)<>2) THEN RAISE EXCEPTION 'Ledger unbalanced'; END IF;
 IF (SELECT count(*) FROM union_pay_lab.posting)<>3 THEN RAISE EXCEPTION 'Duplicate or rejected operation persisted'; END IF;
 IF has_schema_privilege('authenticated','union_pay_lab','USAGE') OR has_schema_privilege('anon','union_pay_lab','USAGE') THEN RAISE EXCEPTION 'Private schema exposed'; END IF;
END $fn$;
SELECT 'PASS concurrent capture, replay, balance, refund ceiling, balanced postings, isolation';
