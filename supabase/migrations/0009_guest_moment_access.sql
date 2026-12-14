-- Default deny: no moment granted until owner explicitly selects it.
ALTER TABLE public.guests ADD COLUMN moment_access integer[] DEFAULT ARRAY[]::integer[];
ALTER TABLE public.guests ADD CONSTRAINT union_guest_moment_access CHECK(moment_access IS NULL OR (cardinality(moment_access)<=500 AND array_position(moment_access,NULL) IS NULL AND (cardinality(moment_access)=0 OR array_ndims(moment_access)=1) AND 0<ALL(moment_access)));
-- Direct anonymous reads would bypass token-based server projection.
DROP POLICY IF EXISTS public_read_schedule_items ON public.schedule_items;
