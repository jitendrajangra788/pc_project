#!/usr/bin/env bash
# User-space PostgreSQL on AWS EC2 (no root/sudo required).
set -euo pipefail

APP_DIR="${APP_DIR:-/home/jeetu/apps/skypc}"
PGHOME="${PGHOME:-$APP_DIR/.local/pgsql}"
PGDATA="${PGDATA:-$APP_DIR/.pgdata}"
export PATH="$PGHOME/bin:$PATH"
export LD_LIBRARY_PATH="$PGHOME/lib:${LD_LIBRARY_PATH:-}"

mkdir -p "$APP_DIR/.local" "$APP_DIR/backups/skypc-pg"

if [[ ! -x "$PGHOME/bin/postgres" ]]; then
  echo "ERROR: postgres binaries missing at $PGHOME"
  exit 1
fi

SECRET_FILE="$APP_DIR/.pgpass.secret"
if [[ -f "$SECRET_FILE" ]]; then
  PGPASS="$(tr -d '\r\n' < "$SECRET_FILE")"
else
  PGPASS="$(openssl rand -base64 24 | tr -d '/+=' | head -c 28)"
  printf '%s' "$PGPASS" > "$SECRET_FILE"
  chmod 600 "$SECRET_FILE"
fi

PGPORT=5432
if ss -lntp 2>/dev/null | grep -q ':5432 '; then
  # only reuse our own if already ours; else 5433
  if ! pg_isready -h 127.0.0.1 -p 5432 -U skypc >/dev/null 2>&1; then
    PGPORT=5433
  fi
fi
printf '%s' "$PGPORT" > "$APP_DIR/.pgport"

if [[ ! -f "$PGDATA/PG_VERSION" ]]; then
  echo "==> initdb"
  initdb -D "$PGDATA" -U skypc --auth-local=trust --auth-host=scram-sha-256
fi

CONF="$PGDATA/postgresql.conf"
# rewrite key settings
python3 - <<PY
from pathlib import Path
conf = Path("$CONF")
text = conf.read_text(encoding="utf-8", errors="ignore")
settings = {
  "listen_addresses": "'127.0.0.1'",
  "port": "$PGPORT",
  "shared_buffers": "128MB",
  "max_connections": "40",
  "logging_collector": "on",
  "log_directory": "'log'",
  "log_filename": "'postgresql-%Y-%m-%d.log'",
}
lines = text.splitlines()
out = []
seen = set()
for line in lines:
  stripped = line.strip()
  key = None
  if stripped and not stripped.startswith("#") and "=" in stripped:
    key = stripped.split("=", 1)[0].strip()
  if key in settings:
    out.append(f"{key} = {settings[key]}")
    seen.add(key)
  else:
    out.append(line)
for key, val in settings.items():
  if key not in seen:
    out.append(f"{key} = {val}")
conf.write_text("\n".join(out) + "\n", encoding="utf-8")
PY

cat > "$PGDATA/pg_hba.conf" <<'EOF'
# TYPE  DATABASE        USER            ADDRESS                 METHOD
local   all             all                                     trust
host    all             all             127.0.0.1/32            scram-sha-256
host    all             all             ::1/128                 scram-sha-256
EOF

mkdir -p "$PGDATA/log"

if ! pg_ctl -D "$PGDATA" status >/dev/null 2>&1; then
  echo "==> starting postgres on $PGPORT"
  pg_ctl -D "$PGDATA" -l "$PGDATA/logfile" start
  sleep 2
fi

pg_isready -h 127.0.0.1 -p "$PGPORT" -U skypc

# Local socket auth is trust — avoid TCP password prompts during bootstrap.
createdb -U skypc skypc 2>/dev/null || true

# set password for TCP auth
psql -U skypc -d postgres -v ON_ERROR_STOP=1 \
  -c "ALTER USER skypc WITH PASSWORD '$PGPASS';"

# Verify TCP + password works for the app URL
export PGPASSWORD="$PGPASS"
psql -h 127.0.0.1 -p "$PGPORT" -U skypc -d skypc -c "SELECT current_database(), current_user;"

# connection URL for app
URL="postgresql://skypc:${PGPASS}@127.0.0.1:${PGPORT}/skypc?sslmode=disable"
printf '%s\n' "$URL" > "$APP_DIR/.database_url.local"
chmod 600 "$APP_DIR/.database_url.local"

# daily backup cron (user crontab)
BACKUP_SCRIPT="$APP_DIR/scripts/backup-local-postgres.sh"
mkdir -p "$APP_DIR/scripts"
cat > "$BACKUP_SCRIPT" <<'BACKUP'
#!/usr/bin/env bash
set -euo pipefail
APP_DIR=/home/jeetu/apps/skypc
export PATH="$APP_DIR/.local/pgsql/bin:$PATH"
export LD_LIBRARY_PATH="$APP_DIR/.local/pgsql/lib:${LD_LIBRARY_PATH:-}"
PGPORT="$(tr -d '\r\n' < "$APP_DIR/.pgport" 2>/dev/null || echo 5432)"
STAMP="$(date +%Y%m%d)"
OUT="$APP_DIR/backups/skypc-pg/skypc-$STAMP.sql.gz"
mkdir -p "$APP_DIR/backups/skypc-pg"
pg_dump -h 127.0.0.1 -p "$PGPORT" -U skypc skypc | gzip > "$OUT"
# keep 14 days
find "$APP_DIR/backups/skypc-pg" -name 'skypc-*.sql.gz' -mtime +14 -delete
BACKUP
chmod +x "$BACKUP_SCRIPT"

# install cron if missing
CRON_LINE="15 3 * * * $BACKUP_SCRIPT >> $APP_DIR/backups/skypc-pg/cron.log 2>&1"
(crontab -l 2>/dev/null | grep -v 'backup-local-postgres.sh' || true; echo "$CRON_LINE") | crontab -

echo "==> READY"
echo "PORT=$PGPORT"
echo "URL_FILE=$APP_DIR/.database_url.local"
echo "SECRET_FILE=$SECRET_FILE"
