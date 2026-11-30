import { execFileSync } from "child_process";
import path from "path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const BACKUP_DB_SCRIPT = path.join(ROOT, "scripts", "backup-thrive.sh");
const BACKUP_CENTRAL_SCRIPT = path.join(ROOT, "scripts", "backup-centralized-db.sh");
const BACKUP_STORAGE_SCRIPT = path.join(ROOT, "scripts", "backup-storage.sh");

describe("Backup & Storage Script Safety Guards", () => {
  it("backup-thrive.sh fails fast when required environment variables are missing", () => {
    expect(() =>
      execFileSync("bash", [BACKUP_DB_SCRIPT], {
        env: { NODE_ENV: "test", PATH: process.env.PATH ?? "" },
        stdio: "pipe",
      })
    ).toThrow();
  });

  it("backup-thrive.sh rejects BACKUP_OUT_DIR inside a Git repository (DEC-005)", () => {
    let stderr = "";
    try {
      execFileSync("bash", [BACKUP_DB_SCRIPT], {
        env: {
          NODE_ENV: "test",
          PATH: process.env.PATH ?? "",
          DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/postgres",
          BACKUP_OUT_DIR: path.join(ROOT, "documentation"),
          BACKUP_PASSPHRASE: "test-passphrase-123",
        },
        stdio: "pipe",
      });
    } catch (err) {
      stderr = String((err as { stderr?: Buffer }).stderr ?? "");
    }
    expect(stderr).toMatch(/must NOT be inside a Git repository/i);
  });

  it("backup-storage.sh rejects STORAGE_BACKUP_DIR inside a Git repository (DEC-005)", () => {
    let stderr = "";
    try {
      execFileSync("bash", [BACKUP_STORAGE_SCRIPT], {
        env: {
          NODE_ENV: "test",
          PATH: process.env.PATH ?? "",
          SUPABASE_URL: "https://example.supabase.co",
          SUPABASE_SECRET_KEY: "sb_secret_test_placeholder",
          STORAGE_BACKUP_DIR: path.join(ROOT, "documentation"),
        },
        stdio: "pipe",
      });
    } catch (err) {
      stderr = String((err as { stderr?: Buffer }).stderr ?? "");
    }
    expect(stderr).toMatch(/must NOT be inside a Git repository/i);
  });

  it("backup-centralized-db.sh rejects BACKUP_OUT_DIR inside a Git repository (DEC-005)", () => {
    let stderr = "";
    try {
      execFileSync("bash", [BACKUP_CENTRAL_SCRIPT], {
        env: {
          NODE_ENV: "test",
          PATH: process.env.PATH ?? "",
          DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/postgres",
          BACKUP_OUT_DIR: path.join(ROOT, "documentation"),
          BACKUP_PASSPHRASE: "test-passphrase-123",
        },
        stdio: "pipe",
      });
    } catch (err) {
      stderr = String((err as { stderr?: Buffer }).stderr ?? "");
    }
    expect(stderr).toMatch(/must NOT be inside a Git repository/i);
  });
});
