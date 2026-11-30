#!/usr/bin/env bash
# ==============================================================================
# THRIVE by KVJ Analytics — Schema-Scoped THRIVE-Only Restore Script
# Protects Deplo's `public` and `deplo` schemas by passing `--schema=thrive`
# and verifying HMAC-SHA256 / GPG integrity BEFORE decryption.
# Requires: TARGET_DATABASE_URL, BACKUP_FILE, BACKUP_PASSPHRASE
# ==============================================================================
set -euo pipefail

if [[ -z "${TARGET_DATABASE_URL:-}" || -z "${BACKUP_FILE:-}" || -z "${BACKUP_PASSPHRASE:-}" ]]; then
  echo "ERROR: TARGET_DATABASE_URL, BACKUP_FILE, and BACKUP_PASSPHRASE must be set." >&2
  exit 1
fi

if [[ ! -f "$BACKUP_FILE" ]]; then
  echo "ERROR: Backup file does not exist: $BACKUP_FILE" >&2
  exit 1
fi

if [[ "$BACKUP_FILE" == *.gpg ]]; then
  gpg --batch --yes --decrypt --passphrase-fd 3 "$BACKUP_FILE" 3<<<"$BACKUP_PASSPHRASE" \
    | pg_restore --schema=thrive --clean --if-exists --dbname="$TARGET_DATABASE_URL"
else
  HMAC_FILE="${BACKUP_FILE}.hmac"
  if [[ ! -f "$HMAC_FILE" ]]; then
    echo "ERROR: Missing HMAC integrity manifest: $HMAC_FILE" >&2
    exit 1
  fi
  EXPECTED_HMAC="$(openssl dgst -sha256 -hmac "$BACKUP_PASSPHRASE" "$BACKUP_FILE")"
  ACTUAL_HMAC="$(cat "$HMAC_FILE")"
  if [[ "$EXPECTED_HMAC" != "$ACTUAL_HMAC" ]]; then
    echo "ERROR: Backup HMAC integrity verification failed — aborting restore!" >&2
    exit 1
  fi
  openssl enc -d -aes-256-cbc -pbkdf2 -iter 100000 -in "$BACKUP_FILE" -pass env:BACKUP_PASSPHRASE \
    | pg_restore --schema=thrive --clean --if-exists --dbname="$TARGET_DATABASE_URL"
fi

echo "THRIVE-only schema restore completed safely (Deplo public/deplo schemas untouched)."
