-- Additive budget migration: legacy paid flags backfilled without inventing partial payments.
ALTER TABLE public.budget_items ADD COLUMN paid_amount numeric;
UPDATE public.budget_items SET paid_amount=CASE WHEN paid THEN actual ELSE 0 END;
ALTER TABLE public.budget_items ADD CONSTRAINT union_budget_amounts CHECK(planned>=0 AND actual>=0 AND paid_amount>=0 AND paid_amount<=actual AND planned<=100000000 AND actual<=100000000 AND planned=round(planned,2) AND actual=round(actual,2) AND paid_amount=round(paid_amount,2));
CREATE FUNCTION public.union_budget_payment_guard() RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog AS $$
BEGIN
 IF NEW.paid_amount IS NULL THEN NEW.paid_amount:=CASE WHEN NEW.paid THEN NEW.actual ELSE 0 END;
 ELSIF TG_OP='UPDATE' AND NEW.paid IS DISTINCT FROM OLD.paid AND NEW.paid_amount IS NOT DISTINCT FROM OLD.paid_amount THEN NEW.paid_amount:=CASE WHEN NEW.paid THEN NEW.actual ELSE 0 END;
 END IF;
 NEW.paid:=NEW.actual>0 AND NEW.paid_amount=NEW.actual;
 RETURN NEW;
END $$;
CREATE TRIGGER union_budget_payment_guard BEFORE INSERT OR UPDATE ON public.budget_items FOR EACH ROW EXECUTE FUNCTION public.union_budget_payment_guard();
