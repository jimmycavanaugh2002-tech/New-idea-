import { test, expect } from "@playwright/test";

test.describe("golden path", () => {
  test("sign up, add an item, watch its status, sign out", async ({ page }) => {
    const email = `e2e-${Date.now()}@example.com`;

    await page.goto("/signup");
    await page.getByLabel("Name").fill("Test User");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill("correct-horse-battery-9");
    await page.getByRole("button", { name: /create account/i }).click();

    await page.waitForURL("**/dashboard");
    await expect(page.getByText("Your vault is empty")).toBeVisible();

    await page.getByRole("link", { name: /add your first item/i }).click();
    await page.waitForURL("**/items/new");

    await page.getByLabel("Name").fill("Test Espresso Machine");
    await page.getByLabel("Category").selectOption("APPLIANCE");
    await page.getByLabel("Purchase date").fill("2026-01-01");
    await page.getByLabel("Purchase price").fill("899");
    await page.getByRole("button", { name: /add to vault/i }).click();

    await page.waitForURL("**/items/**");
    await expect(page.getByRole("heading", { name: "Test Espresso Machine" })).toBeVisible();
    await expect(page.getByText("100").first()).toBeVisible();
    await expect(page.getByText(/no action needed/i)).toBeVisible();

    // Add a task due today so it shows red, and confirm the health ring and
    // "what should I know" summary react to it immediately.
    await page.getByRole("button", { name: /add a task/i }).click();
    await page.getByLabel("Title").fill("Descale machine");
    await page.getByLabel("Due date").fill("2026-01-01");
    await page.getByRole("button", { name: /^add task$/i }).click();
    await expect(page.getByText("Descale machine", { exact: true })).toBeVisible();
    await expect(page.getByText(/overdue/i).first()).toBeVisible();

    await page.getByRole("link", { name: "Dashboard", exact: true }).click();
    await page.waitForURL("**/dashboard");
    await expect(page.getByText("1 item tracked")).toBeVisible();
    await expect(page.getByText(/you may have forgotten/i)).toBeVisible();

    await page.getByRole("link", { name: "Assistant" }).click();
    await page.waitForURL("**/assistant");
    await expect(page.getByText(/ask vaultly about your stuff/i)).toBeVisible();

    await page.goto("/settings");
    await page.getByRole("button", { name: /sign out/i }).click();
    await page.waitForURL("**/login");

    await page.goto("/dashboard");
    await page.waitForURL("**/login**");
  });
});
