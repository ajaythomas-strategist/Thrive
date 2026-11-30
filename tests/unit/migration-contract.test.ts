import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";

const MIGRATIONS_DIR = path.join(process.cwd(), "supabase", "migrations");

function readAllMigrations(): string {
  const files = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith(".sql"))
    .sort();
  return files.map((f) => fs.readFileSync(path.join(MIGRATIONS_DIR, f), "utf8")).join("\n");
}

describe("SQL Migration Contract & RLS Completeness Audit", () => {
  const allSql = readAllMigrations();

  it("ensures every CREATE TRIGGER has a matching DROP TRIGGER IF EXISTS", () => {
    const triggerMatches = [...allSql.matchAll(/CREATE\s+TRIGGER\s+([a-zA-Z0-9_]+)/gi)];
    expect(triggerMatches.length).toBeGreaterThan(0);
    for (const match of triggerMatches) {
      const triggerName = match[1];
      expect(allSql).toMatch(new RegExp(`DROP\\s+TRIGGER\\s+IF\\s+EXISTS\\s+${triggerName}`, "i"));
    }
  });

  it("enables ROW LEVEL SECURITY on every thrive.* and shared.* table", () => {
    const tableMatches = [
      ...allSql.matchAll(/CREATE\s+TABLE\s+IF\s+NOT\s+EXISTS\s+((?:thrive|shared)\.[a-zA-Z0-9_]+)/gi),
    ];
    expect(tableMatches.length).toBeGreaterThan(20);
    for (const match of tableMatches) {
      const tableName = match[1];
      expect(allSql).toMatch(
        new RegExp(`ALTER\\s+TABLE\\s+${tableName.replace(".", "\\.")}\\s+ENABLE\\s+ROW\\s+LEVEL\\s+SECURITY`, "i")
      );
    }
  });

  it("prohibits permissive USING (true) RLS policies and protects audit_logs", () => {
    expect(allSql).not.toMatch(/USING\s*\(\s*true\s*\)/i);
    expect(allSql).toMatch(/REVOKE\s+UPDATE,\s*DELETE\s+ON\s+thrive\.audit_logs\s+FROM\s+authenticated,\s*anon/i);
  });

  it("enforces strict owner_user_id = auth.uid() on private email_accounts and email_messages", () => {
    expect(allSql).toMatch(/ON\s+thrive\.email_accounts[\s\S]*owner_user_id\s*=\s*auth\.uid\(\)/i);
    expect(allSql).toMatch(/ON\s+thrive\.email_messages[\s\S]*owner_user_id\s*=\s*auth\.uid\(\)/i);
  });

  it("denies DELETE on business tables for authenticated and enforces anti-reassignment in 009", () => {
    const m009 = fs.readFileSync(
      path.join(MIGRATIONS_DIR, "20261128000009_m8_rls_complete_and_grants.sql"),
      "utf8"
    );
    expect(m009).toMatch(/GRANT\s+SELECT,\s*INSERT,\s*UPDATE\s+ON\s+ALL\s+TABLES\s+IN\s+SCHEMA\s+thrive\s+TO\s+authenticated/i);
    expect(m009).not.toMatch(/GRANT\s+SELECT,\s*INSERT,\s*UPDATE,\s*DELETE\s+ON\s+ALL\s+TABLES/i);
    expect(m009).toMatch(/approver_id\s*<>\s*requested_by/i);
  });

  it("enforces last-super-admin protection, approval replay guard, and function EXECUTE revocation in 010", () => {
    const m010 = fs.readFileSync(
      path.join(MIGRATIONS_DIR, "20261128000010_m8_rls_remediation_and_triggers.sql"),
      "utf8"
    );
    expect(m010).toMatch(/prevent_last_super_admin_removal/i);
    expect(m010).toMatch(/guard_commercial_approval_update/i);
    expect(m010).toMatch(/REVOKE\s+ALL\s+ON\s+FUNCTION\s+thrive\.record_audit_event/i);
    expect(m010).toMatch(/REVOKE\s+ALL\s+ON\s+FUNCTION\s+thrive\.bootstrap_super_admin/i);
    expect(m010).toMatch(/pol_thrive_training_opp_details_select/i);
    expect(m010).toMatch(/pol_thrive_project_opp_details_select/i);
  });

  it("enforces active super-admin deactivation guard, proposal immutability, and record-level BD isolation in 011", () => {
    const m011 = fs.readFileSync(
      path.join(MIGRATIONS_DIR, "20261128000011_m8_db_security_deep_hardening.sql"),
      "utf8"
    );
    expect(m011).toMatch(/prevent_last_active_super_admin_deactivation/i);
    expect(m011).toMatch(/guard_proposal_update/i);
    expect(m011).toMatch(/guard_locked_proposal_version/i);
    expect(m011).toMatch(/GRANT\s+USAGE,\s*SELECT\s+ON\s+ALL\s+SEQUENCES\s+IN\s+SCHEMA\s+thrive\s+TO\s+authenticated/i);
    expect(m011).toMatch(/o\.business_division\s*=\s*'Training BD'/i);
    expect(m011).toMatch(/o\.business_division\s*=\s*'Project BD'/i);
  });

  it("sets default privileges, helper function scoping, and advisory locks in 012", () => {
    const m012 = fs.readFileSync(
      path.join(MIGRATIONS_DIR, "20261128000012_m8_default_privs_and_advisory_locks.sql"),
      "utf8"
    );
    expect(m012).toMatch(/ALTER\s+DEFAULT\s+PRIVILEGES\s+IN\s+SCHEMA\s+thrive\s+REVOKE\s+ALL\s+ON\s+FUNCTIONS\s+FROM\s+PUBLIC/i);
    expect(m012).toMatch(/pg_advisory_xact_lock/i);
    expect(m012).toMatch(/REVOKE\s+ALL\s+ON\s+FUNCTION\s+thrive\.is_active_user/i);
  });

  it("isolates thrive and deplo schemas and enables RLS on shared.app_memberships in 013", () => {
    const m013 = fs.readFileSync(
      path.join(MIGRATIONS_DIR, "20261128000013_m8_centralized_deplo_compat.sql"),
      "utf8"
    );
    expect(m013).toMatch(/CREATE\s+SCHEMA\s+IF\s+NOT\s+EXISTS\s+deplo/i);
    expect(m013).toMatch(/REVOKE\s+ALL\s+ON\s+SCHEMA\s+thrive\s+FROM\s+PUBLIC,\s*anon/i);
    expect(m013).toMatch(/REVOKE\s+ALL\s+ON\s+SCHEMA\s+deplo\s+FROM\s+PUBLIC,\s*anon/i);
    expect(m013).toMatch(/ALTER\s+TABLE\s+shared\.app_memberships\s+ENABLE\s+ROW\s+LEVEL\s+SECURITY/i);
  });

  it("enforces shared.app_memberships inside thrive.is_active_user in 014", () => {
    const m014 = fs.readFileSync(
      path.join(MIGRATIONS_DIR, "20261128000014_m8_app_membership_enforcement.sql"),
      "utf8"
    );
    expect(m014).toMatch(/shared\.app_memberships/i);
    expect(m014).toMatch(/app_code\s*=\s*'thrive'/i);
    expect(m014).toMatch(/COALESCE\(m\.is_enabled,\s*TRUE\)\s*=\s*TRUE/i);
  });
});
