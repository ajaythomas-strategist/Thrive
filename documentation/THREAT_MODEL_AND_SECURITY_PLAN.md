# THRIVE — Threat Model (STRIDE) & OWASP ASVS 5.0 Security Plan

| STRIDE Threat | OWASP API / ASVS Mapping | Attack Scenario | Mitigation Implemented | Verification |
| :--- | :--- | :--- | :--- | :--- |
| **Spoofing** | API2 / ASVS V6 | Forged E2E cookie or Telegram webhook | `THRIVE_E2E_TEST_MODE` disabled unless server env flags set; `timingSafeEqual` on webhook & HMAC `initData` | `security-hardening.test.ts` |
| **Tampering** | API3 / ASVS V2 | Owner/division reassignment via `UPDATE` or tampered unsubscribe link | Migration `009` `WITH CHECK` prevents reassignment; HMAC-SHA256 unsubscribe token | `migration-contract.test.ts`, `api-routes.test.ts` |
| **Repudiation** | API8 / ASVS V8 | Deleting or altering `thrive.audit_logs` | `REVOKE UPDATE, DELETE ON thrive.audit_logs FROM authenticated, anon` | `migration-contract.test.ts` |
| **Info Disclosure** | API3 / ASVS V4 | Super Admin reading private employee inbox; client secret leak | `email_accounts`/`email_messages` strictly `owner_user_id = auth.uid()`; server-only service role | `rbac.test.ts`, `migration-contract.test.ts` |
| **Denial of Service** | API4 / ASVS V4 | Public form spam flood or oversized payloads | 50 KB payload cap, IP+slug sliding-window rate limiter (`429`), honeypot | `security-hardening.test.ts`, `api-routes.test.ts` |
| **Elevation of Privilege** | API1, API5 / ASVS V8 | Cross-division BD access or self-approving proposals | `canAccessRecord`, `canApproveProposal`, `approver_id <> requested_by`, division RLS | `rbac.test.ts`, `security-hardening.test.ts` |
