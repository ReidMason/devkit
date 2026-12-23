import { expect, test, type Page } from "@playwright/test";
import { slowMotion } from "./motion";

const { slowDown, hold, finish } = slowMotion("reveal-fade");

const row = (page: Page) => page.getByRole("checkbox", { name: "Select billing" });
const action = (page: Page) => page.getByText("Restart selected");
const actionOpacity = (page: Page) =>
  action(page).evaluate((el) => {
    let opacity = 1;
    for (let node: Element | null = el; node; node = node.parentElement) opacity *= Number(getComputedStyle(node).opacity);
    return opacity;
  });

test("bulk actions fade in and out, and can't be reached once they are leaving", async ({ page }) => {
  await page.goto("/#/list");
  await slowDown(page);
  await expect(action(page)).toHaveCount(0);

  await row(page).click();
  await hold(page, 0.1);
  const arriving = await actionOpacity(page);
  expect(arriving).toBeGreaterThan(0);
  expect(arriving).toBeLessThan(1);
  await finish(page);
  await expect.poll(() => actionOpacity(page)).toBe(1);
  const place = await action(page).boundingBox();

  await row(page).click();
  await hold(page, 0.1);
  const leaving = await actionOpacity(page);
  expect(leaving).toBeGreaterThan(0);
  expect(leaving).toBeLessThan(1);
  expect(await action(page).boundingBox()).toEqual(place);
  await expect(page.getByRole("button", { name: "Restart selected" })).toHaveCount(0);
  await page.getByRole("checkbox", { name: "Select all" }).focus();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("checkbox", { name: "Select api-gateway" })).toBeFocused();

  await finish(page);
  await expect(action(page)).toHaveCount(0);
});
