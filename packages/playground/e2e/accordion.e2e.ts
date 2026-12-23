import { expect, test } from "@playwright/test";

for (const name of ["Keyboard shortcuts", "Advanced"])
  test(`the focus ring leaves room around "${name}" without moving it`, async ({ page }) => {
    await page.goto("/#/settings");
    const trigger = page.getByRole("button", { name });
    const labelStart = () =>
      trigger.evaluate((el) => {
        const text = document.createRange();
        text.selectNodeContents(el);
        return text.getBoundingClientRect().left;
      });
    const before = await labelStart();

    await trigger.press("Shift");
    await expect(trigger).toBeFocused();
    const ring = await trigger.evaluate((el) => {
      const style = getComputedStyle(el, "::before");
      return {
        drawn: style.boxShadow.includes("2px"),
        left: el.getBoundingClientRect().left + parseFloat(style.left),
        pageScrolls: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      };
    });
    expect(ring.drawn).toBe(true);
    expect(before - ring.left).toBeGreaterThanOrEqual(6);
    expect(await labelStart()).toBe(before);
    expect(ring.pageScrolls).toBe(false);
  });
