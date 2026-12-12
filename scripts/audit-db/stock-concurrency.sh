#!/usr/bin/env bash
set -euo pipefail
container="$1"
run(){ docker exec -i "$container" psql -X -v ON_ERROR_STOP=1 -U postgres -d union_audit "$@"; }
run < scripts/audit-db/stock-lab.sql
run < scripts/audit-db/stock-setup.sql
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
(run -c "BEGIN; SELECT union_stock_lab.allocate('owner',1,'sale','sell',1,now()+interval '2 days',NULL); SELECT pg_sleep(2); COMMIT;" >"$tmp/sale" 2>&1) &
p1=$!
(run -c "BEGIN; SELECT union_stock_lab.allocate('owner',1,'rental','rent',1,now()+interval '3 days',now()+interval '4 days'); SELECT pg_sleep(2); COMMIT;" >"$tmp/rental" 2>&1) &
p2=$!
s1=0; s2=0
wait "$p1" || s1=$?
wait "$p2" || s2=$?
cat "$tmp/sale" "$tmp/rental"
if [[ "$s1" -eq 0 && "$s2" -ne 0 ]]; then grep -q 'Stock capacity conflict' "$tmp/rental"
elif [[ "$s2" -eq 0 && "$s1" -ne 0 ]]; then grep -q 'Stock capacity conflict' "$tmp/sale"
else echo 'Expected exactly one successful allocation'; exit 1; fi
run < scripts/audit-db/stock-assertions.sql
