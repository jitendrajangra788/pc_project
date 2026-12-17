#!/usr/bin/env bash
# Run ON the CloudPanel server (SSH) as root or site user.
# Usage:
#   export SITE_USER=skypc
#   export APP_DIR=/home/skypc/htdocs/skypc.in
#   bash scripts/cloudpanel-deploy.sh
set -euo pipefail

SITE_USER="${SITE_USER:-skypc}"
APP_DIR="${APP_DIR:-/home/${SITE_USER}/htdocs/skypc.in}"
REPO_URL="${REPO_URL:-https://github.com/jitendrajangra788/pc_project.git}"
BRANCH="${BRANCH:-main}"
PORT="${PORT:-3000}"

echo "==> App dir: $APP_DIR"
mkdir -p "$(dirname "$APP_DIR")"

if [[ ! -d "$APP_DIR/.git" ]]; then
  git clone --branch "$BRANCH" "$REPO_URL" "$APP_DIR"
else
  cd "$APP_DIR"
  git fetch origin
  git checkout "$BRANCH"
  git pull --ff-only origin "$BRANCH"
fi

cd "$APP_DIR"

if [[ ! -f .env ]]; then
  echo "ERROR: create $APP_DIR/.env first (copy from .env.example)."
  exit 1
fi

# Swap space helps 2GB servers survive next build
if ! swapon --show | grep -q .; then
  echo "==> Adding 2G swap (temporary for build)"
  fallocate -l 2G /swapfile-skypc || dd if=/dev/zero of=/swapfile-skypc bs=1M count=2048
  chmod 600 /swapfile-skypc
  mkswap /swapfile-skypc
  swapon /swapfile-skypc
fi

export NODE_OPTIONS="${NODE_OPTIONS:---max-old-space-size=1536}"

npm ci
npx prisma generate --schema prisma/schema.postgres.prisma
# Schema only — do not force seed on every deploy
npx prisma db push --schema prisma/schema.postgres.prisma
# Keep previous static assets online while Next rebuilds `.next` (avoids unstyled mobile).
STATIC_BAK=""
if [[ -d .next/static ]]; then
  STATIC_BAK="$(mktemp -d /tmp/skypc-static-XXXXXX)"
  cp -a .next/static "$STATIC_BAK/static"
  echo "==> Backed up .next/static -> $STATIC_BAK"
fi

restore_static() {
  if [[ -n "$STATIC_BAK" && -d "$STATIC_BAK/static" ]]; then
    mkdir -p .next
    rm -rf .next/static
    mv "$STATIC_BAK/static" .next/static
    echo "==> Restored previous .next/static after build failure"
  fi
}
trap restore_static ERR

# Avoid full package.json build (db push already done)
npx next build
trap - ERR
rm -rf "$STATIC_BAK"

# Sync public CSS used by layout fallback (must exist after every deploy)
mkdir -p public/css
if [[ -f css/styles.css ]]; then cp -f css/styles.css public/css/styles.css; fi
if [[ -f css/cms-admin.css ]]; then cp -f css/cms-admin.css public/css/cms-admin.css; fi

if command -v pm2 >/dev/null 2>&1; then
  pm2 restart skypc --update-env || {
    pm2 delete skypc 2>/dev/null || true
    PORT="$PORT" pm2 start npm --name skypc -- start
  }
  pm2 save
else
  echo "Install pm2: npm i -g pm2"
  exit 1
fi

echo "==> Done. Point Nginx/CloudPanel reverse proxy to 127.0.0.1:$PORT"
echo "==> Test: curl -I http://127.0.0.1:$PORT"
