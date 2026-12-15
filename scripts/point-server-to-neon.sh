#!/usr/bin/env bash
# Run ON AWS as jeetu (pass Neon URL from Vercel / local .env):
#   export NEON_URL='postgresql://...neon.tech/neondb?sslmode=require'
#   cd ~/apps/skypc && bash scripts/point-server-to-neon.sh
set -euo pipefail

APP_DIR="${APP_DIR:-$HOME/apps/skypc}"
cd "$APP_DIR"

if [[ -z "${NEON_URL:-}" ]]; then
  echo "Set NEON_URL to your Vercel Neon connection string first."
  exit 1
fi

cp -a .env ".env.bak-$(date +%Y%m%d%H%M%S)"

esc=$(printf '%s\n' "$NEON_URL" | sed -e 's/[&|]/g\\&/g')
if grep -q '^DATABASE_URL=' .env; then
  sed -i "s|^DATABASE_URL=.*|DATABASE_URL=${esc}|" .env
else
  printf '\nDATABASE_URL=%s\n' "$NEON_URL" >> .env
fi

if grep -q '^DATABASE_URL_NEON=' .env; then
  sed -i "s|^DATABASE_URL_NEON=.*|DATABASE_URL_NEON=${esc}|" .env
else
  printf 'DATABASE_URL_NEON=%s\n' "$NEON_URL" >> .env
fi

echo "==> DATABASE_URL → Neon (same DB as Vercel)"
grep -E '^DATABASE_URL=' .env | sed 's/:[^:@]*@/:***@/'

export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
# shellcheck disable=SC1091
[[ -s "$NVM_DIR/nvm.sh" ]] && . "$NVM_DIR/nvm.sh"

npx prisma generate --schema prisma/schema.postgres.prisma
pm2 restart skypc --update-env
sleep 2
curl -sI http://127.0.0.1:3000 | head -5
echo "Done — refresh https://www.skypc.in"
