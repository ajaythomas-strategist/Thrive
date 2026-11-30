#!/usr/bin/env bash
# ==============================================================================
# THRIVE by KVJ Analytics — Storage Asset Backup Procedure (Creative & LP Assets)
# PostgreSQL pg_dump does NOT include Supabase Storage objects.
# Requires: SUPABASE_URL, SUPABASE_SECRET_KEY, STORAGE_BACKUP_DIR (outside Git)
# ==============================================================================
set -euo pipefail

if [[ -z "${SUPABASE_URL:-}" || -z "${SUPABASE_SECRET_KEY:-}" || -z "${STORAGE_BACKUP_DIR:-}" ]]; then
  echo "ERROR: SUPABASE_URL, SUPABASE_SECRET_KEY, and STORAGE_BACKUP_DIR must be set." >&2
  exit 1
fi

if git -C "$STORAGE_BACKUP_DIR" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "ERROR: STORAGE_BACKUP_DIR must NOT be inside a Git repository (DEC-005)." >&2
  exit 1
fi

mkdir -p "$STORAGE_BACKUP_DIR"
chmod 700 "$STORAGE_BACKUP_DIR"
echo "Storage backup target verified outside Git: $STORAGE_BACKUP_DIR"
echo "Ready to sync buckets: creative-assets, landing-page-assets (requires live Supabase Storage)."
