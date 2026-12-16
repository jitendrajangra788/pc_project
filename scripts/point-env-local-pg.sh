#!/usr/bin/env bash
# Point SKYPC .env at local EC2 Postgres; keep Neon URL as backup.
set -euo pipefail
APP_DIR=/home/jeetu/apps/skypc
cd "$APP_DIR"
ENV_FILE="$APP_DIR/.env"
LOCAL_URL="$(tr -d '\r\n' < "$APP_DIR/.database_url.local")"
if [[ -z "$LOCAL_URL" ]]; then
  echo "Missing $APP_DIR/.database_url.local"
  exit 1
fi

# Backup env
cp -a "$ENV_FILE" "$ENV_FILE.bak.$(date +%Y%m%d%H%M%S)"

python3 - <<'PY'
from pathlib import Path
import re
app = Path("/home/jeetu/apps/skypc")
env_path = app / ".env"
local_url = (app / ".database_url.local").read_text(encoding="utf-8").strip()
text = env_path.read_text(encoding="utf-8", errors="ignore")
# Capture current DATABASE_URL before overwrite
m = re.search(r"^DATABASE_URL=(.*)$", text, re.M)
old = m.group(1).strip() if m else ""
if old and "neon.tech" in old:
    if re.search(r"^DATABASE_URL_NEON=", text, re.M):
        text = re.sub(r"^DATABASE_URL_NEON=.*$", f"DATABASE_URL_NEON={old}", text, count=1, flags=re.M)
    else:
        text += f"\nDATABASE_URL_NEON={old}\n"
if re.search(r"^DATABASE_URL=", text, re.M):
    text = re.sub(r"^DATABASE_URL=.*$", f"DATABASE_URL={local_url}", text, count=1, flags=re.M)
else:
    text += f"\nDATABASE_URL={local_url}\n"
env_path.write_text(text, encoding="utf-8")
print("DATABASE_URL ->", local_url.split("@")[-1])
if "neon.tech" in old:
    print("DATABASE_URL_NEON kept as backup")
PY

# Show masked
grep -E '^DATABASE_URL=' "$ENV_FILE" | sed -E 's#://[^@/]+@#://***@#'
grep -E '^DATABASE_URL_NEON=' "$ENV_FILE" | sed -E 's#://[^@/]+@#://***@#' || true
