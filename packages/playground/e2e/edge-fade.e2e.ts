import { expect, test, type Locator, type Page } from "@playwright/test";

const scrollers = [
  {
    name: "mobile nav",
    path: "/#/dashboard",
    scroller: (page: Page) => page.getByRole("navigation", { name: "Main" }),
  },
  {
    name: "tabs",
    path: "/",
    scroller: (page: Page) =>
      page.getByRole("tablist", { name: "Settings sections" }).first().locator(".."),
  },
];

const supportsScrollFade = (page: Page) =>
  page.evaluate(() => CSS.supports("animation-timeline: scroll()"));

const fades = (scroller: Locator) =>
  scroller.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      start: style.getPropertyValue("--edge-fade-start"),
      end: style.getPropertyValue("--edge-fade-end"),
      masked: style.maskImage !== "none",
    };
  });

const scrollTo = (scroller: Locator, position: "start" | "middle" | "end") =>
  scroller.evaluate((element, target) => {
    const range = element.scrollWidth - element.clientWidth;
    element.scrollLeft = { start: 0, middle: range / 2, end: range }[target];
  }, position);

for (const { name, path, scroller } of scrollers) {
  test.describe(name, () => {
    test("fades only at an edge with more to show", async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 720 });
      await page.goto(path);
      test.skip(!(await supportsScrollFade(page)), "no scroll-driven animation");
      const element = scroller(page);

      await scrollTo(element, "start");
      await expect.poll(() => fades(element)).toEqual({ start: "0px", end: "40px", masked: true });
      await scrollTo(element, "middle");
      await expect.poll(() => fades(element)).toEqual({ start: "40px", end: "40px", masked: true });
      await scrollTo(element, "end");
      await expect.poll(() => fades(element)).toEqual({ start: "40px", end: "0px", masked: true });
    });

    test("has no fade, and still scrolls, without scroll-driven animation", async ({
      page,
    }) => {
      await page.setViewportSize({ width: 320, height: 720 });
      await page.goto(path);
      test.skip(await supportsScrollFade(page), "scroll-driven animation is supported");
      const element = scroller(page);

      expect((await fades(element)).masked).toBe(false);
      await scrollTo(element, "end");
      const hidden = await element.evaluate((root) => {
        const last = [...root.querySelectorAll("a, [role=tab]")].at(-1)!;
        return last.getBoundingClientRect().right - root.getBoundingClientRect().right;
      });
      expect(hidden).toBeLessThan(1);
    });
  });
}

test("tabs that fit have no fade", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/");
  test.skip(!(await supportsScrollFade(page)), "no scroll-driven animation");
  const list = page.getByRole("tablist", { name: "Sync sections" }).first().locator("..");
  await expect(list).toBeVisible();
  expect(await fades(list)).toEqual({ start: "0px", end: "0px", masked: true });
});
