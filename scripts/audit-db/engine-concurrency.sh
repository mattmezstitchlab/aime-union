#!/usr/bin/env bash
set -euo pipefail
container="$1"
run(){ docker exec -i "$container" psql -X -v ON_ERROR_STOP=1 -U postgres -d union_audit "$@"; }
run < scripts/audit-db/engine-lab.sql
run < scripts/audit-db/engine-setup.sql
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
# Two independently connected SQL transactions overlap. First locks and sleeps before commit.
(run -c "BEGIN; SELECT union_engine_lab.accept_booking('musicien',(SELECT id FROM union_engine_lab.commitment WHERE request_key='first')); SELECT pg_sleep(2); COMMIT;" >"$tmp/first" 2>&1) &
p1=$!
(run -c "BEGIN; SELECT union_engine_lab.accept_booking('musicien',(SELECT id FROM union_engine_lab.commitment WHERE request_key='second')); SELECT pg_sleep(2); COMMIT;" >"$tmp/second" 2>&1) &
p2=$!
s1=0; s2=0
wait "$p1" || s1=$?
wait "$p2" || s2=$?
cat "$tmp/first" "$tmp/second"
if [[ "$s1" -eq 0 && "$s2" -ne 0 ]]; then
  grep -q 'conflicting key value violates exclusion constraint' "$tmp/second"
elif [[ "$s2" -eq 0 && "$s1" -ne 0 ]]; then
  grep -q 'conflicting key value violates exclusion constraint' "$tmp/first"
else
  echo "Expected exactly one success and one capacity conflict"; exit 1
fi
run < scripts/audit-db/engine-assertions.sql
