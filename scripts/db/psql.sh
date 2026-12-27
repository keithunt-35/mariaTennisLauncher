#!/usr/bin/env bash
set -euo pipefail

repository_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$repository_root"

container_id="$(bash scripts/db/compose.sh ps --quiet db)"
if [[ -z "$container_id" ]]; then
  printf '%s\n' "PostgreSQL is not running. Run: npm run db:up" >&2
  exit 1
fi

exec bash scripts/db/compose.sh exec db sh -ceu '
  exec psql --username "$POSTGRES_USER" --dbname "$POSTGRES_DB"
'
