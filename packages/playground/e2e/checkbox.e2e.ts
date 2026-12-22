import { expect, test } from "@playwright/test";

test("a checkbox keeps its 6px corners at a large radius", async ({ page }) => {
  await page.goto("/#/settings");
  await page
    .locator("html")
    .evaluate((root) => root.style.setProperty("--radius", "1.5rem"));

  await expect(
    page.getByRole("checkbox", { name: "Require approval for production" }),
  ).toHaveCSS("border-radius", "6px");
});
