#!/usr/bin/env bash
set -euo pipefail
container="$1"
run(){ docker exec -i "$container" psql -X -v ON_ERROR_STOP=1 -U postgres -d union_audit "$@"; }
run < scripts/audit-db/pay-lab.sql
run < scripts/audit-db/pay-setup.sql
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
(run -c "BEGIN; SELECT union_pay_lab.capture('owner',1,'capture-a',7000); SELECT pg_sleep(2); COMMIT;" >"$tmp/a" 2>&1) &
p1=$!
(run -c "BEGIN; SELECT union_pay_lab.capture('owner',1,'capture-b',7000); SELECT pg_sleep(2); COMMIT;" >"$tmp/b" 2>&1) &
p2=$!
s1=0; s2=0
wait "$p1" || s1=$?
wait "$p2" || s2=$?
cat "$tmp/a" "$tmp/b"
if [[ "$s1" -eq 0 && "$s2" -ne 0 ]]; then grep -q 'Outstanding balance conflict' "$tmp/b"
elif [[ "$s2" -eq 0 && "$s1" -ne 0 ]]; then grep -q 'Outstanding balance conflict' "$tmp/a"
else echo 'Expected exactly one successful capture'; exit 1; fi
run < scripts/audit-db/pay-assertions.sql
