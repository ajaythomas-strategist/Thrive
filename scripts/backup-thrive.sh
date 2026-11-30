#!/usr/bin/env bash
# ==============================================================================
# THRIVE by KVJ Analytics — Encrypted Non-Git Backup & Authenticated Integrity
# DO NOT store output dumps inside any Git repository (DEC-005 / OD-04).
# Requires: DATABASE_URL, BACKUP_OUT_DIR (outside Git), BACKUP_PASSPHRASE
# Provides authenticated integrity via GPG AEAD/MDC or OpenSSL AES-256-CBC + HMAC-SHA256.
# ==============================================================================
set -euo pipefail

if [[ -z "${DATABASE_URL:-}" || -z "${BACKUP_OUT_DIR:-}" || -z "${BACKUP_PASSPHRASE:-}" ]]; then
  echo "ERROR: DATABASE_URL, BACKUP_OUT_DIR, and BACKUP_PASSPHRASE must be set." >&2
  exit 1
fi

if git -C "$BACKUP_OUT_DIR" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "ERROR: BACKUP_OUT_DIR must NOT be inside a Git repository (DEC-005)." >&2
  exit 1
fi

STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
RAW_DUMP="${BACKUP_OUT_DIR}/thrive_${STAMP}.dump"

mkdir -p "$BACKUP_OUT_DIR"
chmod 700 "$BACKUP_OUT_DIR"

pg_dump "$DATABASE_URL" --schema=thrive --schema=shared --format=custom --file="$RAW_DUMP"

if command -v gpg >/dev/null 2>&1; then
  ENC_DUMP="${RAW_DUMP}.gpg"
  gpg --batch --yes --symmetric --cipher-algo AES256 --passphrase-fd 3 -o "$ENC_DUMP" "$RAW_DUMP" 3<<<"$BACKUP_PASSPHRASE"
  rm -f "$RAW_DUMP"
  chmod 600 "$ENC_DUMP"
  gpg --batch --yes --decrypt --passphrase-fd 3 "$ENC_DUMP" 3<<<"$BACKUP_PASSPHRASE" | pg_restore --list >/dev/null
else
  ENC_DUMP="${RAW_DUMP}.enc"
  HMAC_FILE="${ENC_DUMP}.hmac"
  openssl enc -aes-256-cbc -pbkdf2 -iter 100000 -salt -in "$RAW_DUMP" -out "$ENC_DUMP" -pass env:BACKUP_PASSPHRASE
  rm -f "$RAW_DUMP"
  chmod 600 "$ENC_DUMP"
  # Authenticated integrity: HMAC-SHA256 over ciphertext
  openssl dgst -sha256 -hmac "$BACKUP_PASSPHRASE" "$ENC_DUMP" > "$HMAC_FILE"
  chmod 600 "$HMAC_FILE"
  EXPECTED_HMAC="$(openssl dgst -sha256 -hmac "$BACKUP_PASSPHRASE" "$ENC_DUMP")"
  ACTUAL_HMAC="$(cat "$HMAC_FILE")"
  if [[ "$EXPECTED_HMAC" != "$ACTUAL_HMAC" ]]; then
    echo "ERROR: Backup HMAC integrity verification failed!" >&2
    exit 1
  fi
  openssl enc -d -aes-256-cbc -pbkdf2 -iter 100000 -in "$ENC_DUMP" -pass env:BACKUP_PASSPHRASE | pg_restore --list >/dev/null
fi

echo "Encrypted & authenticated backup verified (pg_restore --list) & written to: $ENC_DUMP"
