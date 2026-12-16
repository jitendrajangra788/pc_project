#!/usr/bin/env bash
# Start user-space Postgres if not running (for @reboot / deploy).
set -euo pipefail
APP_DIR=/home/jeetu/apps/skypc
export PATH="$APP_DIR/.local/pgsql/bin:/usr/bin:/bin:$PATH"
export LD_LIBRARY_PATH="$APP_DIR/.local/pgsql/lib:${LD_LIBRARY_PATH:-}"
PGDATA="$APP_DIR/.pgdata"
if [[ ! -d "$PGDATA" ]]; then
  echo "No PGDATA at $PGDATA"
  exit 1
fi
if pg_ctl -D "$PGDATA" status >/dev/null 2>&1; then
  echo "postgres already running"
  exit 0
fi
pg_ctl -D "$PGDATA" -l "$PGDATA/logfile" start
sleep 1
pg_isready -h 127.0.0.1 -p "$(tr -d '\r\n' < "$APP_DIR/.pgport" 2>/dev/null || echo 5432)" -U skypc
