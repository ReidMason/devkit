import { expect, test } from "@playwright/test";

test("a field clicked to close a Sheet that is not modal keeps the focus and the typing", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Beside the page" }).first().click();
  const sheet = page.getByRole("dialog", { name: "Keyboard help" });
  await expect(sheet).toBeVisible();

  const note = page.getByRole("textbox", { name: "Quick note" }).first();
  await note.click();
  await expect(sheet).toHaveCount(0);
  await page.evaluate(() => new Promise((resolve) => setTimeout(resolve)));
  await page.keyboard.type("hello");
  await expect(note).toBeFocused();
  await expect(note).toHaveValue("hello");
});

test("a Dialog opened from a menu returns focus to the menu's button", async ({ page }) => {
  await page.goto("/");
  const actions = page.getByRole("button", { name: "Library actions" }).first();
  await actions.press("Enter");
  await page.getByRole("menuitem", { name: "Show details" }).press("Enter");
  const dialog = page.getByRole("dialog", { name: "Library details" });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(actions).toBeFocused();
});

test("restarting the selected services leaves focus on Select all", async ({ page }) => {
  await page.goto("/#/list");
  await page.getByRole("checkbox", { name: "Select billing" }).press("Space");
  await page.getByRole("button", { name: "Restart selected" }).press("Enter");
  const dialog = page.getByRole("dialog", { name: "Restart selected services?" });
  await dialog.getByRole("button", { name: "Restart", exact: true }).press("Enter");
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole("checkbox", { name: "Select all" })).toBeFocused();
});
