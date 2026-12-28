#!/usr/bin/env bash
set -euo pipefail

repository_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$repository_root"

container_id="$(bash scripts/db/compose.sh ps --quiet db)"
if [[ -z "$container_id" ]]; then
  printf '%s\n' "PostgreSQL is not running. Run: npm run db:up" >&2
  exit 1
fi

health_status="$(docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}missing{{end}}' "$container_id")"
if [[ "$health_status" != "healthy" ]]; then
  printf 'PostgreSQL container is not healthy: %s\n' "$health_status" >&2
  exit 1
fi

bash scripts/db/compose.sh exec -T db sh -ceu '
  pg_isready --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" >/dev/null
  psql \
    --username "$POSTGRES_USER" \
    --dbname "$POSTGRES_DB" \
    --no-align \
    --tuples-only \
    --set ON_ERROR_STOP=1 \
    --command "SELECT current_database(), current_user, current_setting('"'"'TimeZone'"'"'), current_setting('"'"'data_checksums'"'"');"

  PGPASSWORD="$APP_DB_PASSWORD" psql \
    --host 127.0.0.1 \
    --username "$APP_DB_USER" \
    --dbname "$POSTGRES_DB" \
    --no-align \
    --tuples-only \
    --set ON_ERROR_STOP=1 \
    --command "SELECT rolname, rolsuper, rolcreatedb, rolcreaterole, has_schema_privilege(current_user, '"'"'public'"'"', '"'"'CREATE'"'"'), has_schema_privilege(current_user, '"'"'prisma'"'"', '"'"'USAGE'"'"'), has_table_privilege(current_user, '"'"'prisma.signatures'"'"', '"'"'SELECT'"'"') FROM pg_catalog.pg_roles WHERE rolname = current_user;"
'
