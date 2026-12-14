#!/usr/bin/env bash
# Run ON server as jeetu (already SSH'd):
#   bash <(curl -fsSL https://raw.githubusercontent.com/jitendrajangra788/pc_project/main/scripts/cloudpanel-jeetu-setup.sh)
# Or after git clone locally on server:
#   cd ~/apps/skypc && bash scripts/cloudpanel-jeetu-setup.sh
set -euo pipefail

APP_DIR="${APP_DIR:-$HOME/apps/skypc}"
REPO_URL="${REPO_URL:-https://github.com/jitendrajangra788/pc_project.git}"
BRANCH="${BRANCH:-main}"
PORT="${PORT:-3000}"

echo "==> Deploy dir: $APP_DIR"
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
  cat > .env <<'EOF'
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://USER:PASS@HOST/DB?sslmode=require
AUTH_SECRET=change-me-long-random
AUTH_TRUST_HOST=true
AUTH_URL=https://www.skypc.in
NEXTAUTH_URL=https://www.skypc.in
NEXT_PUBLIC_SITE_URL=https://www.skypc.in
NEXT_PUBLIC_ADMIN_LANDING_URL=https://admin.skypc.in
ADMIN_LANDING_HOSTS=admin.skypc.in
COOKIE_SECURE=1
EOF
  echo "ERROR: Created template .env — edit secrets then re-run:"
  echo "  nano $APP_DIR/.env"
  echo "  bash $APP_DIR/scripts/cloudpanel-jeetu-setup.sh"
  exit 1
fi

# Node via nvm if present, else system node
export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
# shellcheck disable=SC1091
[[ -s "$NVM_DIR/nvm.sh" ]] && . "$NVM_DIR/nvm.sh"

if ! command -v node >/dev/null 2>&1; then
  echo "==> Installing Node 20 via nvm"
  curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
  # shellcheck disable=SC1091
  . "$HOME/.nvm/nvm.sh"
  nvm install 20
  nvm use 20
fi

echo "==> Node $(node -v)"

if ! command -v pm2 >/dev/null 2>&1; then
  npm i -g pm2
fi

# Swap helps 2GB RAM during next build
if ! swapon --show 2>/dev/null | grep -q .; then
  if [[ -w / ]]; then
    echo "==> Creating 2G swap"
    sudo fallocate -l 2G /swapfile-skypc 2>/dev/null || sudo dd if=/dev/zero of=/swapfile-skypc bs=1M count=2048
    sudo chmod 600 /swapfile-skypc
    sudo mkswap /swapfile-skypc
    sudo swapon /swapfile-skypc
  else
    echo "WARN: no swap and no sudo — build may OOM on 2GB"
  fi
fi

export NODE_OPTIONS="${NODE_OPTIONS:---max-old-space-size=1536}"

npm ci
npx prisma generate --schema prisma/schema.postgres.prisma
npx prisma db push --schema prisma/schema.postgres.prisma
npx next build

pm2 delete skypc 2>/dev/null || true
PORT="$PORT" pm2 start npm --name skypc -- start
pm2 save
pm2 startup | tail -5 || true

mkdir -p public/uploads

echo ""
echo "==> App should answer on http://127.0.0.1:$PORT"
curl -sI "http://127.0.0.1:$PORT" | head -5 || true
echo ""
echo "CloudPanel: create/edit site as Node.js Reverse Proxy → http://127.0.0.1:$PORT"
echo "Domains: www.skypc.in and/or admin.skypc.in"
echo "Done."
