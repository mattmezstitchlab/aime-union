#!/usr/bin/env bash
# CI-only disposable PostgreSQL instance; synthetic data, no hosted connection.
set -euo pipefail
test "${GITHUB_ACTIONS:-}" = true
container="${1:?CI postgres container required}"
test "$(docker exec "$container" psql -X -qAt -U postgres -d union_audit -c "select current_database()")" = union_audit
docker exec -i "$container" psql -X -v ON_ERROR_STOP=1 --single-transaction -U postgres -d union_audit < scripts/audit-db/hosted-owner-parity.sql
docker exec -i "$container" psql -X -v ON_ERROR_STOP=1 --single-transaction -U postgres -d union_audit < scripts/audit-db/foundation-fixtures.sql
docker exec -i "$container" psql -X -v ON_ERROR_STOP=1 -U postgres -d union_audit < scripts/audit-db/foundation-check.sql
umask 077
dir="$(mktemp -d)"
trap 'rm -rf "$dir"; docker exec "$container" dropdb -U postgres --if-exists union_restore_audit >/dev/null' EXIT
docker exec "$container" pg_dump -U postgres -d union_audit --format=custom > "$dir/dump"
docker exec "$container" createdb -U postgres -T template0 union_restore_audit
docker exec -i "$container" pg_restore --exit-on-error --single-transaction -U postgres -d union_restore_audit < "$dir/dump"
docker exec -i "$container" psql -X -v ON_ERROR_STOP=1 -U postgres -d union_restore_audit < scripts/audit-db/foundation-check.sql
for db in union_audit union_restore_audit; do
 docker exec "$container" psql -X -qAt -U postgres -d "$db" -c "select format('SELECT %L, count(*), md5(coalesce(string_agg(to_jsonb(t)::text, '','' ORDER BY to_jsonb(t)::text),'''')) FROM %I.%I t;',schemaname||'.'||tablename,schemaname,tablename) from pg_tables where schemaname='public' order by tablename" | docker exec -i "$container" psql -X -qAt -v ON_ERROR_STOP=1 -U postgres -d "$db" > "$dir/$db"
done
diff -u "$dir/union_audit" "$dir/union_restore_audit"
echo 'PASS native PostgreSQL dump/restore, data and hosted-policy fixture'
