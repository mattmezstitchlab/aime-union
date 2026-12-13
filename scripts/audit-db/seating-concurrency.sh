#!/usr/bin/env bash
set -euo pipefail
db="$1"
run(){ docker exec -i "$db" psql -X -v ON_ERROR_STOP=1 -U postgres -d union_audit "$@"; }
run <<'SQL'
INSERT INTO public.weddings(user_id,slug) VALUES ('11111111-1111-4111-8111-111111111111','seating-race'),('22222222-2222-4222-8222-222222222222','seating-other');
INSERT INTO public.guest_tables(wedding_id,user_id,name,capacity) SELECT id,user_id,'race-table',6 FROM public.weddings WHERE slug='seating-race';
INSERT INTO public.guests(wedding_id,user_id,name,party_size) SELECT id,user_id,'race-a',4 FROM public.weddings WHERE slug='seating-race';
INSERT INTO public.guests(wedding_id,user_id,name,party_size) SELECT id,user_id,'race-b',4 FROM public.weddings WHERE slug='seating-race';
INSERT INTO public.guests(wedding_id,user_id,name,party_size) SELECT id,user_id,'race-outsider',1 FROM public.weddings WHERE slug='seating-other';
SQL
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
run >"$tmp/a" 2>&1 <<'SQL' &
BEGIN;
UPDATE public.guests SET table_id=(SELECT id FROM public.guest_tables WHERE name='race-table') WHERE name='race-a';
SELECT pg_sleep(2);
COMMIT;
SQL
first=$!
sleep .3
if run >"$tmp/b" 2>&1 <<'SQL'
UPDATE public.guests SET table_id=(SELECT id FROM public.guest_tables WHERE name='race-table') WHERE name='race-b';
SQL
then
  wait "$first" || true
  echo 'Concurrent overbooking accepted'; exit 1
fi
wait "$first"
grep -q 'SEATING: capacity exceeded' "$tmp/b"
run <<'SQL'
DO $$
BEGIN
 IF (SELECT sum(party_size) FROM public.guests WHERE table_id=(SELECT id FROM public.guest_tables WHERE name='race-table'))<>4 THEN RAISE EXCEPTION 'Wrong occupancy'; END IF;
 BEGIN
 UPDATE public.guest_tables SET capacity=3 WHERE name='race-table';
 RAISE EXCEPTION 'Capacity reduction accepted';
 EXCEPTION WHEN check_violation THEN NULL; END;
 BEGIN
 UPDATE public.guests SET table_id=(SELECT id FROM public.guest_tables WHERE name='race-table') WHERE name='race-outsider';
 RAISE EXCEPTION 'Cross-wedding allocation accepted';
 EXCEPTION WHEN check_violation THEN NULL; END;
END $$;
DELETE FROM public.weddings WHERE slug IN ('seating-race','seating-other');
SQL
echo 'PASS seating concurrency, capacity reduction and isolation'
