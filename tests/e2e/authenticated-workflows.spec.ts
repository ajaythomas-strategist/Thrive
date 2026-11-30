import { test, expect, type Page } from "@playwright/test";

const TEST_SECRET = "thrive-e2e-isolated-secret-2026";

async function loginAs(
  page: Page,
  role: "super_admin" | "ceo_management" | "sales" | "training_bd" | "project_bd" | "marketing"
) {
  const res = await page.request.post("/api/test-auth/login", {
    data: { secret: TEST_SECRET, role },
  });
  expect(res.ok()).toBe(true);
}

test.describe("THRIVE Authenticated End-to-End Workflows (Controlled Test Auth + Mocked Repo)", () => {
  test.beforeEach(async ({ page }) => {
    const reset = await page.request.post("/api/test-auth/reset", {
      data: { secret: TEST_SECRET },
    });
    expect(reset.ok()).toBe(true);
    await loginAs(page, "super_admin");
  });

  test("Dashboard, Organisations & Departments CRUD", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page.getByText(/Welcome back, Asha Admin/i)).toBeVisible();

    await page.goto("/crm/organisations");
    await page.getByPlaceholder("Organisation Name").fill("Quantum Tech College");
    await page.getByPlaceholder("City (optional)").fill("Hyderabad");
    await page.getByRole("button", { name: "+ Add Organisation" }).click();
    await expect(page.getByText("Organisation created successfully.")).toBeVisible();
    await expect(page.getByText("Quantum Tech College")).toBeVisible();

    await page.getByRole("button", { name: "Manage & Departments" }).first().click();
    await page.getByPlaceholder("Department Name").fill("Department of AI");
    await page.getByRole("button", { name: "+ Dept" }).click();
    await expect(page.getByText("Department added.")).toBeVisible();
    await expect(page.getByText("Department of AI")).toBeVisible();
  });

  test("Contacts CRUD & WhatsApp Click-to-Chat", async ({ page }) => {
    await page.goto("/crm/contacts");
    await page.getByPlaceholder("Full Name").fill("Prof. Siddharth Nair");
    await page.getByPlaceholder("Official Email").fill("siddharth@quantum.edu.in");
    await page.getByPlaceholder("Mobile / WhatsApp (+91...)").fill("+919845012345");
    await page.getByRole("button", { name: "+ Add Contact" }).click();
    await expect(page.getByText("Contact created successfully.")).toBeVisible();
    await expect(page.getByText("Prof. Siddharth Nair")).toBeVisible();
  });

  test("Leads creation, status update & assignment", async ({ page }) => {
    await page.goto("/leads");
    await page.getByPlaceholder("Lead Title").fill("Quantum AI Faculty Workshop");
    await page.getByPlaceholder("Intake Email").fill("dean@quantum.edu.in");
    await page.getByRole("button", { name: "+ Create Lead" }).click();
    await expect(page.getByText(/Lead created/i)).toBeVisible();
    await expect(page.getByText("Quantum AI Faculty Workshop")).toBeVisible();

    await page.getByLabel("Status for Quantum AI Faculty Workshop").selectOption("Qualified");
    await expect(page.getByText("Lead updated.")).toBeVisible();
  });

  test("Pipeline stage transitions, Won validation & Proposals approval", async ({ page }) => {
    await page.goto("/pipeline");
    await page.getByPlaceholder("Opportunity Name").fill("Quantum Enterprise BI Deal");
    await page.getByRole("button", { name: "+ New Opportunity" }).click();
    await expect(page.getByText("Opportunity created.")).toBeVisible();

    await page.getByRole("button", { name: "Open Detail & Proposals" }).first().click();
    await page.getByLabel("Target Stage").selectOption("Won");
    await page.getByPlaceholder("Final Deal Value (₹)").fill("400000");
    await page.getByLabel("Actual Close Date").fill("2026-11-28");
    await page.getByRole("button", { name: "Save Stage Transition" }).click();
    await expect(page.getByText("Opportunity updated to Won.")).toBeVisible();

    await page.getByPlaceholder("Scope summary...").fill("Full enterprise BI rollout and training");
    await page.getByRole("button", { name: "+ Create Proposal" }).click();
    await expect(page.getByText(/Proposal PRP-/i)).toBeVisible();
  });

  test("Training BD, Project BD & Activities workflows", async ({ page }) => {
    await page.goto("/training-bd");
    await page.getByPlaceholder("Code (e.g. TRN-AI-301)").fill("TRN-GEN-501");
    await page.getByPlaceholder("Programme Name").fill("Generative AI for Analysts");
    await page.getByRole("button", { name: "+ Add" }).click();
    await expect(page.getByText("Training programme added to catalogue.")).toBeVisible();
    await expect(page.getByText("Generative AI for Analysts")).toBeVisible();

    await page.goto("/project-bd");
    await page.getByPlaceholder("Partner Name").fill("DataScale Consulting");
    await page.getByPlaceholder("Specialty").fill("Snowflake & dbt");
    await page.getByRole("button", { name: "+ Partner" }).click();
    await expect(page.getByText("Delivery partner registered.")).toBeVisible();
    await expect(page.getByText("DataScale Consulting")).toBeVisible();

    await page.goto("/activities");
    await page.getByPlaceholder("Follow-up Title").fill("Send final MoU draft");
    await page.getByRole("button", { name: "+ Schedule Follow-up" }).click();
    await expect(page.getByText("Follow-up scheduled.")).toBeVisible();
    await expect(page.getByText("Send final MoU draft")).toBeVisible();
  });

  test("Campaigns, Email Designer, Poster Studio, Landing Pages & Social/Ads", async ({ page }) => {
    await page.goto("/campaigns");
    await page.getByPlaceholder("Campaign Name").fill("Q4 Executive Analytics Drive");
    await page.getByPlaceholder("Objective").fill("Acquire 25 corporate BI leads");
    await page.getByRole("button", { name: "+ Create Campaign" }).click();
    await expect(page.getByText(/Campaign created/i)).toBeVisible();

    await page.goto("/creatives");
    await page.getByRole("button", { name: "Add Text" }).click();
    await page.getByRole("button", { name: "Save Design" }).click();
    await expect(page.getByText(/saved to Creative Studio/i)).toBeVisible();

    await page.goto("/landing-pages");
    await page.getByPlaceholder("Landing Page Title").fill("Corporate BI Bootcamp 2027");
    await page.getByPlaceholder("slug-name").fill("corporate-bi-2027");
    await page.getByRole("button", { name: "+ Create Landing Page" }).click();
    await expect(page.getByText(/created as draft/i)).toBeVisible();
    await expect(page.getByText(/corporate-bi-2027/i)).toBeVisible();

    await page.goto("/social-ads");
    await expect(page.getByRole("heading", { name: /Content Calendar/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /Ad Performance/i })).toBeVisible();
  });

  test("Analytics filters, Integrations & Admin User management", async ({ page }) => {
    await page.goto("/analytics");
    await page.getByLabel("Division Filter").selectOption("Training BD");
    await page.getByLabel("Financial Year Filter").selectOption("FY2026-27");
    await expect(page.getByText("Won Revenue")).toBeVisible();

    await page.goto("/settings/integrations");
    await expect(page.getByText("Gmail / Outlook 1:1 OAuth")).toBeVisible();

    await page.goto("/admin/users");
    await page.getByPlaceholder("Full Name").fill("Neha Analyst");
    await page.getByPlaceholder("Email Address").fill("neha@kvjanalytics.test");
    await page.getByRole("button", { name: "+ Invite User" }).click();
    await expect(page.getByText("User invitation sent.")).toBeVisible();
    await expect(page.getByText("Neha Analyst")).toBeVisible();
  });
});
