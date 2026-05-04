#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
LOG_DIR="$REPO_ROOT/data/raw/instagram/logs"
LOG_FILE="$LOG_DIR/sync.log"
LIMIT="${1:-10}"

mkdir -p "$LOG_DIR"
cd "$REPO_ROOT"

{
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] sync start"
  node src/sync-all.js --limit "$LIMIT" --write-csv --append-new
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] sync exit $?"
} 2>&1 | tee -a "$LOG_FILE"
