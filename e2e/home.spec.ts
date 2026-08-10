import { test, expect } from "@playwright/test";

test.describe("marketing homepage", () => {
  test("shows the core pitch and primary CTAs", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { name: /Everything you own/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /get started free/i }).first()).toBeVisible();
    await expect(page.getByText("2025 GMC Sierra")).toBeVisible();
    await expect(page.getByText("Action recommended")).toBeVisible();

    await expect(page.getByRole("heading", { name: /more than a warranty tracker/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /own it/i })).toBeVisible();
  });

  test("nav links to sign in and sign up", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: "Sign in" }).first()).toHaveAttribute("href", "/login");
  });
});
