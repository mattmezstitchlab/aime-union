-- Seating invariants. Test in isolation before applying to hosted data.
-- Fail rather than silently rewrite pre-existing inconsistent allocations.
DO $$
BEGIN
 IF EXISTS(SELECT 1 FROM public.guests g LEFT JOIN public.guest_tables t ON t.id=g.table_id
 WHERE g.party_size NOT BETWEEN 1 AND 50 OR (g.table_id IS NOT NULL AND (t.id IS NULL OR t.wedding_id<>g.wedding_id OR t.user_id<>g.user_id)))
 OR EXISTS(SELECT 1 FROM public.guest_tables t WHERE t.capacity NOT BETWEEN 1 AND 500
 OR t.capacity < (SELECT coalesce(sum(g.party_size),0) FROM public.guests g WHERE g.table_id=t.id))
 THEN RAISE EXCEPTION 'SEATING: existing allocations require review'; END IF;
END $$;
ALTER TABLE public.guests ADD CONSTRAINT union_guest_party_size CHECK(party_size BETWEEN 1 AND 50);
ALTER TABLE public.guest_tables ADD CONSTRAINT union_table_capacity CHECK(capacity BETWEEN 1 AND 500);
CREATE INDEX IF NOT EXISTS idx_union_guests_table ON public.guests(table_id);
-- READ COMMITTED is required so the aggregate sees the preceding committed assignment
-- after waiting on the destination table row. Other isolation modes fail closed.
CREATE FUNCTION public.union_seating_guest_guard() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE target public.guest_tables%ROWTYPE; used bigint;
BEGIN
 IF NEW.table_id IS NULL THEN RETURN NEW; END IF;
 IF TG_OP='UPDATE' AND NEW.table_id IS NOT DISTINCT FROM OLD.table_id AND NEW.party_size=OLD.party_size AND NEW.wedding_id=OLD.wedding_id AND NEW.user_id=OLD.user_id THEN RETURN NEW; END IF;
 IF current_setting('transaction_isolation')<>'read committed' THEN
  RAISE EXCEPTION 'SEATING: read committed required' USING ERRCODE='40001';
 END IF;
 SELECT * INTO target FROM public.guest_tables WHERE id=NEW.table_id FOR UPDATE;
 IF NOT FOUND OR target.wedding_id<>NEW.wedding_id OR target.user_id<>NEW.user_id THEN
  RAISE EXCEPTION 'SEATING: invalid destination' USING ERRCODE='23514';
 END IF;
 SELECT coalesce(sum(party_size),0) INTO used FROM public.guests WHERE table_id=NEW.table_id AND id IS DISTINCT FROM NEW.id;
 IF used+NEW.party_size>target.capacity THEN RAISE EXCEPTION 'SEATING: capacity exceeded' USING ERRCODE='23514'; END IF;
 RETURN NEW;
END $$;
CREATE FUNCTION public.union_seating_table_guard() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE used bigint;
BEGIN
 IF NEW.id<>OLD.id OR NEW.wedding_id<>OLD.wedding_id OR NEW.user_id<>OLD.user_id THEN RAISE EXCEPTION 'SEATING: immutable table identity' USING ERRCODE='23514'; END IF;
 IF NEW.capacity=OLD.capacity THEN RETURN NEW; END IF;
 IF current_setting('transaction_isolation')<>'read committed' THEN RAISE EXCEPTION 'SEATING: read committed required' USING ERRCODE='40001'; END IF;
 SELECT coalesce(sum(party_size),0) INTO used FROM public.guests WHERE table_id=OLD.id;
 IF used>NEW.capacity THEN RAISE EXCEPTION 'SEATING: capacity exceeded' USING ERRCODE='23514'; END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.union_seating_guest_guard() FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION public.union_seating_table_guard() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER union_seating_guest_guard BEFORE INSERT OR UPDATE OF table_id,party_size,wedding_id,user_id ON public.guests FOR EACH ROW EXECUTE FUNCTION public.union_seating_guest_guard();
CREATE TRIGGER union_seating_table_guard BEFORE UPDATE OF id,wedding_id,user_id,capacity ON public.guest_tables FOR EACH ROW EXECUTE FUNCTION public.union_seating_table_guard();
