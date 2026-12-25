#!/usr/bin/env bash
# Usage: scripts/restore.sh backups/<file>.dump   REPLACES everything in the database.
set -euo pipefail
file="$(realpath "${1:?Give the backup file to restore}")"
cd "$(dirname "$0")/.."
[ -n "${DATABASE_URL:-}" ] || { set -a; . ./.env; set +a; }
if [ "${CONFIRM:-}" != "RESTORE" ]; then
  read -r -p "This replaces all current website data. Type RESTORE to continue: " CONFIRM
fi
[ "$CONFIRM" = "RESTORE" ] || { echo "Cancelled."; exit 1; }
pg_restore --clean --if-exists --no-owner --no-privileges --single-transaction --exit-on-error --dbname="$DATABASE_URL" "$file"
echo "Restored from $file"
