#!/usr/bin/env sh
set -eu

: "${APP_DB_USER:?APP_DB_USER is required}"
: "${APP_DB_PASSWORD:?APP_DB_PASSWORD is required}"

psql \
  --username "$POSTGRES_USER" \
  --dbname "$POSTGRES_DB" \
  --set ON_ERROR_STOP=1 \
  --set app_db_user="$APP_DB_USER" \
  --set app_db_password="$APP_DB_PASSWORD" <<'SQL'
SELECT format(
  'CREATE ROLE %I LOGIN PASSWORD %L NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT',
  :'app_db_user',
  :'app_db_password'
)
WHERE NOT EXISTS (
  SELECT 1 FROM pg_catalog.pg_roles WHERE rolname = :'app_db_user'
) \gexec

SELECT format('ALTER ROLE %I PASSWORD %L', :'app_db_user', :'app_db_password') \gexec
SELECT format('GRANT CONNECT ON DATABASE %I TO %I', current_database(), :'app_db_user') \gexec
SELECT format('GRANT USAGE ON SCHEMA public TO %I', :'app_db_user') \gexec
CREATE SCHEMA IF NOT EXISTS prisma AUTHORIZATION CURRENT_USER;
SELECT format('GRANT USAGE ON SCHEMA prisma TO %I', :'app_db_user') \gexec
SELECT format('GRANT SELECT ON ALL TABLES IN SCHEMA prisma TO %I', :'app_db_user') \gexec
SELECT format(
  'ALTER DEFAULT PRIVILEGES FOR ROLE %I IN SCHEMA prisma GRANT SELECT ON TABLES TO %I',
  current_user,
  :'app_db_user'
) \gexec
SELECT format(
  'ALTER DEFAULT PRIVILEGES FOR ROLE %I IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO %I',
  current_user,
  :'app_db_user'
) \gexec
SELECT format(
  'ALTER DEFAULT PRIVILEGES FOR ROLE %I IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO %I',
  current_user,
  :'app_db_user'
) \gexec
SQL
