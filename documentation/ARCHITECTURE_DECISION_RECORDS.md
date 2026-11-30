# THRIVE — Architecture Decision Records (ADRs)

Full historical decision log is maintained in [IMPLEMENTATION_DECISION_LOG.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/IMPLEMENTATION_DECISION_LOG.md) (`DEC-001` through `DEC-017`). Key active ADRs:
- **ADR-001 (`DEC-001` vs `DEC-010`):** Dedicated Central Supabase Project (`thrive` + `shared`) is recommended over sharing `srlflfekiftfuteqegwf` (`DayFlow` PROD). **Status:** `OWNER CONFIRMATION REQUIRED` (`OD-13`).
- **ADR-002 (`DEC-006`):** `Own Only` default visibility + strict `Training BD` / `Project BD` isolation enforced at both BFF (`canAccessRecord`) and PostgreSQL RLS (`009`).
- **ADR-003 (`DEC-003`):** Private employee mailboxes (`email_accounts`, `email_messages`) strictly `owner_user_id = auth.uid()`; Super Admin & CEO barred.
- **ADR-004 (`DEC-005`):** Encrypted `pg_dump` backups via `gpg` stored strictly outside Git (`scripts/backup-thrive.sh`).
- **ADR-005 (`DEC-017`):** Hardened Migration `009` revokes `DELETE` on business tables for `authenticated`, splits `FOR ALL` into explicit `SELECT`/`INSERT`/`UPDATE`, and enforces anti-owner/division-reassignment `WITH CHECK` clauses.
