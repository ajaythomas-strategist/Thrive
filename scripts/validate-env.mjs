import { pathToFileURL } from "url";

const REQUIRED_PROD_VARS = [
  "NEXT_PUBLIC_APP_URL",
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SECRET_KEY",
  "DATABASE_URL",
  "OAUTH_TOKEN_ENCRYPTION_KEY",
  "INITIAL_SUPER_ADMIN_EMAIL",
];

/**
 * Validates deployment environment configuration without printing any secret values.
 */
export function validateDeploymentEnv(env = process.env) {
  const errors = [];

  if (env.THRIVE_E2E_TEST_MODE === "1" || env.THRIVE_E2E_TEST_SECRET) {
    errors.push("THRIVE_E2E_TEST_MODE and THRIVE_E2E_TEST_SECRET must be unset in staging/production.");
  }

  for (const key of REQUIRED_PROD_VARS) {
    const val = env[key];
    if (!val || String(val).trim().length === 0) {
      errors.push(`Missing required variable: ${key}`);
    }
  }

  if (env.NEXT_PUBLIC_SUPABASE_URL && !String(env.NEXT_PUBLIC_SUPABASE_URL).startsWith("https://")) {
    errors.push("NEXT_PUBLIC_SUPABASE_URL must use https:// in staging/production.");
  }

  return { ok: errors.length === 0, errors };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = validateDeploymentEnv(process.env);
  if (!result.ok) {
    console.error("THRIVE Deployment Env Check FAILED:");
    for (const err of result.errors) console.error(` - ${err}`);
    process.exit(1);
  }
  console.log("THRIVE Deployment Env Check PASSED (all required keys present; test auth disabled).");
}
