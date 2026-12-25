#!/usr/bin/env bash
# Usage: scripts/backup.sh   Writes backups/adityavariya-<UTC time>.dump
set -euo pipefail
cd "$(dirname "$0")/.."
[ -n "${DATABASE_URL:-}" ] || { set -a; . ./.env; set +a; }
mkdir -p backups && chmod 700 backups
umask 077
f="backups/adityavariya-$(date -u +%Y%m%dT%H%M%SZ).dump"
pg_dump --format=custom --no-owner --no-privileges --dbname="$DATABASE_URL" --file="$f"
pg_restore --list "$f" >/dev/null
echo "Backup written: $f"
