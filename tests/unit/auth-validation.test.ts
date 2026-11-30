import { describe, expect, it } from "vitest";
import { inviteUserSchema, loginSchema } from "@/lib/validation/auth";
import { getPublicEnv, isSupabaseConfigured } from "@/lib/env";

describe("Auth Validation & Environment Guards", () => {
  it("enforces minimum 12-character password on login", () => {
    const short = loginSchema.safeParse({ email: "a@b.com", password: "short" });
    expect(short.success).toBe(false);

    const valid = loginSchema.safeParse({
      email: "user@kvjanalytics.com",
      password: "StrongPassword123!",
    });
    expect(valid.success).toBe(true);
  });

  it("validates invitation payloads against approved roles and divisions", () => {
    const invalidRole = inviteUserSchema.safeParse({
      email: "user@kvjanalytics.com",
      fullName: "Test User",
      role: "root_admin",
      division: "Sales",
    });
    expect(invalidRole.success).toBe(false);

    const validInvite = inviteUserSchema.safeParse({
      email: "user@kvjanalytics.com",
      fullName: "Test User",
      role: "training_bd",
      division: "Training BD",
    });
    expect(validInvite.success).toBe(true);
  });

  it("reports Supabase as unconfigured when no env credentials are supplied", () => {
    const env = getPublicEnv();
    expect(env.NEXT_PUBLIC_APP_NAME).toBe("THRIVE by KVJ Analytics");
    expect(isSupabaseConfigured()).toBe(false);
  });
});
