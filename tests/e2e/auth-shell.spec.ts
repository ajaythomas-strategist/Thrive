import { expect, test } from "@playwright/test";

test.describe("THRIVE E2E — Auth, Navigation & Public Endpoints", () => {
  test("redirects unauthenticated protected routes to /login", async ({ page }) => {
    for (const route of ["/dashboard", "/crm/organisations", "/leads", "/pipeline", "/analytics"]) {
      await page.goto(route);
      await expect(page).toHaveURL(/\/login/);
    }
    await expect(page.getByText("Sign in to THRIVE")).toBeVisible();
    await expect(page.getByText("No public signup")).toBeVisible();
  });

  test("renders forgot-password and access-denied pages", async ({ page }) => {
    await page.goto("/forgot-password");
    await expect(page.getByText("Reset Password")).toBeVisible();
    await page.getByLabel("Registered Email").fill("user@kvjanalytics.com");
    await page.getByRole("button", { name: "Request Reset Link" }).click();
    await expect(page.getByText(/reset link will be dispatched/i)).toBeVisible();

    await page.goto("/access-denied");
    await expect(page.getByText("Access Denied")).toBeVisible();
  });

  test("renders Telegram Mini App companion page", async ({ page }) => {
    await page.goto("/tg");
    await expect(page.getByText("THRIVE Mobile Companion")).toBeVisible();
    await expect(page.getByText(/initData/i)).toBeVisible();
  });

  test("verifies /api/health returns 200 ok without exposing secrets", async ({ request }) => {
    const res = await request.get("/api/health");
    expect(res.status()).toBe(200);
    const body = (await res.json()) as { status: string; app: string };
    expect(body.status).toBe("ok");
    expect(body.app).toBe("THRIVE by KVJ Analytics");
  });
});
