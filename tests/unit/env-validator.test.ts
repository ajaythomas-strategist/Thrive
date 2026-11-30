import { execFileSync } from "child_process";
import path from "path";
import { describe, expect, it } from "vitest";

const VALIDATOR = path.join(process.cwd(), "scripts", "validate-env.mjs");

describe("Deployment Environment Validator", () => {
  it("fails if THRIVE_E2E_TEST_MODE is enabled in production", () => {
    let stderr = "";
    try {
      execFileSync("node", [VALIDATOR], {
        env: {
          NODE_ENV: "production",
          PATH: process.env.PATH ?? "",
          NEXT_PUBLIC_APP_URL: "https://thrive.kvjanalytics.com",
          NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
          NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_x",
          SUPABASE_SECRET_KEY: "sb_secret_x",
          DATABASE_URL: "postgresql://postgres@db.example.co:5432/postgres",
          OAUTH_TOKEN_ENCRYPTION_KEY: "0123456789abcdef0123456789abcdef",
          INITIAL_SUPER_ADMIN_EMAIL: "admin@kvjanalytics.com",
          THRIVE_E2E_TEST_MODE: "1",
        },
        stdio: "pipe",
      });
    } catch (err) {
      stderr = String((err as { stderr?: Buffer }).stderr ?? "");
    }
    expect(stderr).toMatch(/THRIVE_E2E_TEST_MODE/);
  });

  it("passes when all required production keys are set and test auth is disabled", () => {
    const stdout = execFileSync("node", [VALIDATOR], {
      env: {
        NODE_ENV: "production",
        PATH: process.env.PATH ?? "",
        NEXT_PUBLIC_APP_URL: "https://thrive.kvjanalytics.com",
        NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_x",
        SUPABASE_SECRET_KEY: "sb_secret_x",
        DATABASE_URL: "postgresql://postgres@db.example.co:5432/postgres",
        OAUTH_TOKEN_ENCRYPTION_KEY: "0123456789abcdef0123456789abcdef",
        INITIAL_SUPER_ADMIN_EMAIL: "admin@kvjanalytics.com",
      },
      encoding: "utf8",
    });
    expect(stdout).toMatch(/PASSED/);
  });
});
