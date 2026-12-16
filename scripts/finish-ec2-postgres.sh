#!/usr/bin/env bash
set -euo pipefail
APP_DIR=/home/jeetu/apps/skypc
export PATH="$APP_DIR/.local/pgsql/bin:/usr/bin:/bin:$PATH"
export LD_LIBRARY_PATH="$APP_DIR/.local/pgsql/lib:${LD_LIBRARY_PATH:-}"
PGDATA="$APP_DIR/.pgdata"
PGPORT="$(tr -d '\r\n' < "$APP_DIR/.pgport" 2>/dev/null || echo 5432)"

if [[ ! -f "$APP_DIR/.pgpass.secret" ]]; then
  openssl rand -base64 24 | tr -d '/+=' | head -c 28 > "$APP_DIR/.pgpass.secret"
  chmod 600 "$APP_DIR/.pgpass.secret"
fi
PGPASS="$(tr -d '\r\n' < "$APP_DIR/.pgpass.secret")"

pg_ctl -D "$PGDATA" status >/dev/null || pg_ctl -D "$PGDATA" -l "$PGDATA/logfile" start
sleep 1
createdb -U skypc skypc 2>/dev/null || true
psql -U skypc -d postgres -c "ALTER USER skypc WITH PASSWORD '$PGPASS';"
export PGPASSWORD="$PGPASS"
psql -h 127.0.0.1 -p "$PGPORT" -U skypc -d skypc -c "SELECT current_database(), current_user;"

URL="postgresql://skypc:${PGPASS}@127.0.0.1:${PGPORT}/skypc?sslmode=disable"
printf '%s\n' "$URL" > "$APP_DIR/.database_url.local"
chmod 600 "$APP_DIR/.database_url.local"

mkdir -p "$APP_DIR/backups/skypc-pg" "$APP_DIR/scripts"
cat > "$APP_DIR/scripts/backup-local-postgres.sh" <<'BACKUP'
#!/usr/bin/env bash
set -euo pipefail
APP_DIR=/home/jeetu/apps/skypc
export PATH="$APP_DIR/.local/pgsql/bin:/usr/bin:/bin:$PATH"
export LD_LIBRARY_PATH="$APP_DIR/.local/pgsql/lib:${LD_LIBRARY_PATH:-}"
PGPORT="$(tr -d '\r\n' < "$APP_DIR/.pgport" 2>/dev/null || echo 5432)"
STAMP="$(date +%Y%m%d)"
OUT="$APP_DIR/backups/skypc-pg/skypc-$STAMP.sql.gz"
mkdir -p "$APP_DIR/backups/skypc-pg"
pg_dump -h 127.0.0.1 -p "$PGPORT" -U skypc skypc | gzip > "$OUT"
find "$APP_DIR/backups/skypc-pg" -name 'skypc-*.sql.gz' -mtime +14 -delete
BACKUP
chmod +x "$APP_DIR/scripts/backup-local-postgres.sh"
# Ensure TCP auth uses password file for cron dumps without interactive prompt
echo "127.0.0.1:${PGPORT}:skypc:skypc:${PGPASS}" > "$HOME/.pgpass"
chmod 600 "$HOME/.pgpass"

CRON_LINE="15 3 * * * $APP_DIR/scripts/backup-local-postgres.sh >> $APP_DIR/backups/skypc-pg/cron.log 2>&1"
(crontab -l 2>/dev/null | grep -v 'backup-local-postgres.sh' || true; echo "$CRON_LINE") | crontab -

echo READY
echo PORT=$PGPORT
