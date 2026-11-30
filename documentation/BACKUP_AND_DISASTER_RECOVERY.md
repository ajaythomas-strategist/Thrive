# THRIVE — Backup & Disaster Recovery Procedure

- **Script Prepared:** [scripts/backup-thrive.sh](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/scripts/backup-thrive.sh) (uses `pg_dump --schema=thrive --schema=shared --format=custom`, encrypts with `gpg --cipher-algo AES256`, deletes raw dump, and aborts if `BACKUP_OUT_DIR` is inside a Git repository per `DEC-005`).
- **Restore Procedure:** Decrypt `.dump.gpg` via `gpg --decrypt`, restore to clean target via `pg_restore --clean --if-exists --dbname="$TARGET_DATABASE_URL"`, and verify row counts + `thrive.roles` + RLS smoke query.
- **Target RPO / RTO:** 24h daily scheduled backup (RPO ≤ 24h), RTO ≤ 2h.
- **Current Verification Status:** `NOT VERIFIED` (no live backup executed or restore tested; owner must designate `BACKUP_OUT_DIR` per `OD-04` / `OD-14`).
