DO $fn$
DECLARE e union_stock_lab.engagement%ROWTYPE; eid bigint; second bigint; start_at timestamptz:=now()+interval '10 days'; end_at timestamptz:=now()+interval '11 days';
BEGIN
 IF (SELECT count(*) FROM union_stock_lab.engagement WHERE resource_id=1)<>1 OR (SELECT count(*) FROM union_stock_lab.allocation WHERE resource_id=1 AND active)<>1 OR (SELECT count(*) FROM union_stock_lab.fact)<>1 THEN RAISE EXCEPTION 'Partial or duplicate allocation'; END IF;
 SELECT * INTO e FROM union_stock_lab.engagement WHERE resource_id=1;
 IF union_stock_lab.allocate('owner',1,e.request_key,e.mode,1,lower(e.period),upper(e.period))<>e.id THEN RAISE EXCEPTION 'Replay failed'; END IF;
 BEGIN PERFORM union_stock_lab.allocate('owner',1,e.request_key,'lend',1,start_at,end_at); RAISE EXCEPTION 'Mismatch accepted'; EXCEPTION WHEN unique_violation THEN NULL; END;
 BEGIN PERFORM union_stock_lab.transition('outsider',e.id,1,'cancel'); RAISE EXCEPTION 'Unauthorized cancel'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM union_stock_lab.transition('owner',e.id,99,'cancel'); RAISE EXCEPTION 'Stale version accepted'; EXCEPTION WHEN serialization_failure THEN NULL; END;
 IF union_stock_lab.transition('owner',e.id,1,'cancel')<>'cancelled' THEN RAISE EXCEPTION 'Cancellation failed'; END IF;
 IF EXISTS(SELECT 1 FROM union_stock_lab.allocation WHERE engagement_id=e.id AND active) THEN RAISE EXCEPTION 'Capacity not released'; END IF;
 eid:=union_stock_lab.allocate('owner',1,'after-cancel','lend',1,start_at,end_at);
 second:=union_stock_lab.allocate('owner',1,'adjacent','repair',1,end_at,end_at+interval '1 day');
 IF eid=second THEN RAISE EXCEPTION 'Adjacent allocation failed'; END IF;
 eid:=union_stock_lab.allocate('owner',2,'two-units','rent',2,start_at,end_at);
 BEGIN PERFORM union_stock_lab.allocate('owner',2,'third-unit','lend',1,start_at,end_at); RAISE EXCEPTION 'Over capacity'; EXCEPTION WHEN exclusion_violation THEN NULL; END;
 IF (SELECT count(*) FROM union_stock_lab.allocation WHERE engagement_id=eid)<>2 THEN RAISE EXCEPTION 'Quantity atomicity failed'; END IF;
 IF EXISTS(SELECT 1 FROM union_stock_lab.engagement WHERE request_key='third-unit') THEN RAISE EXCEPTION 'Rejected write persisted'; END IF;
 IF has_schema_privilege('authenticated','union_stock_lab','USAGE') OR has_schema_privilege('anon','union_stock_lab','USAGE') THEN RAISE EXCEPTION 'Private schema exposed'; END IF;
END $fn$;
-- A completed permanent transfer keeps its allocation; use synthetic past fixture.
INSERT INTO union_stock_lab.resource(owner_id,title,modes) VALUES('owner','Transferred unit',ARRAY['sell','rent']);
INSERT INTO union_stock_lab.unit(resource_id) VALUES(3);
INSERT INTO union_stock_lab.engagement(resource_id,actor,request_key,mode,quantity,period) VALUES(3,'owner','historical-sale','sell',1,tstzrange(now()-interval '1 day',NULL,'[)'));
INSERT INTO union_stock_lab.allocation(engagement_id,resource_id,unit_id,period) SELECT e.id,3,u.id,e.period FROM union_stock_lab.engagement e CROSS JOIN union_stock_lab.unit u WHERE e.request_key='historical-sale' AND u.resource_id=3;
DO $fn$
DECLARE eid bigint;
BEGIN
 SELECT id INTO eid FROM union_stock_lab.engagement WHERE request_key='historical-sale';
 IF union_stock_lab.transition('owner',eid,1,'complete')<>'completed' THEN RAISE EXCEPTION 'Completion failed'; END IF;
 BEGIN PERFORM union_stock_lab.allocate('owner',3,'after-sale','rent',1,now()+interval '1 day',now()+interval '2 days'); RAISE EXCEPTION 'Sold unit reallocated'; EXCEPTION WHEN exclusion_violation THEN NULL; END;
END $fn$;
SELECT 'PASS concurrent sale/rent, replay, cancellation, multi-unit, adjacent intervals, permanent transfer, isolation';
