#!/usr/bin/env bash
#
# Throwaway local Postgres for running the integration tests and for exercising
# scripts/db-setup.mjs before a deploy touches the real database.
#
#   scripts/local-db.sh start   # initdb, start, print the two URLs
#   scripts/local-db.sh stop
#   scripts/local-db.sh destroy # stop and delete the cluster
#
# The cluster lives outside the repository and holds nothing but test data.

set -euo pipefail

PGROOT="${LOCAL_PG_ROOT:-${TMPDIR:-/tmp}/bm-staging-pg}"
PGDATA="$PGROOT/data"
PGPORT="${LOCAL_PG_PORT:-55432}"
PGLOG="$PGROOT/postgres.log"
APP_PASSWORD="${APP_DB_PASSWORD:-local_dev_password}"

# initdb refuses to run as root, and CI images and agent sandboxes usually are.
# Hand the whole script to the postgres system user rather than failing.
if [ "$(id -u)" -eq 0 ]; then
  RUNAS="${LOCAL_PG_USER:-postgres}"
  if ! id "$RUNAS" >/dev/null 2>&1; then
    echo "ERROR: running as root and no '$RUNAS' user exists to own the server." >&2
    echo "Set LOCAL_PG_USER to an unprivileged user, or run this as one." >&2
    exit 1
  fi
  mkdir -p "$PGROOT"
  chown -R "$RUNAS" "$PGROOT"
  exec su "$RUNAS" -c "LOCAL_PG_ROOT='$PGROOT' LOCAL_PG_PORT='$PGPORT' \
    APP_DB_PASSWORD='$APP_PASSWORD' bash '$(readlink -f "$0")' '${1:-start}'"
fi

find_bin() {
  command -v "$1" 2>/dev/null && return 0
  local candidate
  candidate=$(ls -d /usr/lib/postgresql/*/bin/"$1" 2>/dev/null | sort -V | tail -1)
  [ -n "$candidate" ] && echo "$candidate" && return 0
  echo "ERROR: $1 not found. Install the PostgreSQL server package." >&2
  return 1
}

INITDB=$(find_bin initdb)
PG_CTL=$(find_bin pg_ctl)
CREATEDB=$(find_bin createdb)

start() {
  # PG_VERSION, not the directory: an interrupted first run leaves an empty
  # data directory behind, and testing for the directory alone then skips initdb
  # and fails later with "not a database cluster directory".
  if [ ! -f "$PGDATA/PG_VERSION" ]; then
    mkdir -p "$PGDATA"
    "$INITDB" -D "$PGDATA" -U postgres --auth=trust >/dev/null
  fi

  if ! "$PG_CTL" -D "$PGDATA" status >/dev/null 2>&1; then
    "$PG_CTL" -D "$PGDATA" -l "$PGLOG" \
      -o "-p $PGPORT -c listen_addresses=127.0.0.1" -w start >/dev/null
  fi

  "$CREATEDB" -h 127.0.0.1 -p "$PGPORT" -U postgres railway 2>/dev/null || true

  echo "ADMIN_DATABASE_URL=postgresql://postgres@127.0.0.1:$PGPORT/railway"
  echo "DATABASE_URL=postgresql://bm_app:$APP_PASSWORD@127.0.0.1:$PGPORT/railway"
}

case "${1:-start}" in
  start) start ;;
  stop) "$PG_CTL" -D "$PGDATA" -w stop >/dev/null 2>&1 || true ;;
  destroy)
    "$PG_CTL" -D "$PGDATA" -w stop >/dev/null 2>&1 || true
    rm -rf "$PGROOT"
    ;;
  *)
    echo "usage: $0 {start|stop|destroy}" >&2
    exit 2
    ;;
esac
