import { expect, test, type Page } from "@playwright/test";

test.use({ viewport: { width: 320, height: 720 } });

const nav = (page: Page) => page.getByRole("navigation", { name: "Main" });

const place = (page: Page) =>
  nav(page).evaluate((root) => {
    const item = root.querySelector("[aria-current=page]")!.getBoundingClientRect();
    const edge = root.getBoundingClientRect();
    return {
      inView: item.left >= edge.left && item.right <= edge.right,
      scrolled: root.scrollLeft,
      page: window.scrollY,
    };
  });

async function recordPositions(page: Page) {
  await page.addInitScript(() => {
    const positions: number[] = [];
    Object.assign(window, { navPositions: positions });
    const look = () => {
      const left = document.querySelector("[data-slot=sidebar-nav]")?.scrollLeft;
      if (left !== undefined && positions.at(-1) !== left) positions.push(left);
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  });
  return () =>
    page.evaluate(() => (window as unknown as { navPositions: number[] }).navPositions);
}

test("the current nav item starts in view, without a visible scroll", async ({ page }) => {
  await page.route("**/*.woff2", (route) => route.abort());
  const positions = await recordPositions(page);
  await page.goto("/#/states");
  await expect(nav(page)).toHaveAttribute("data-ready");
  const { inView, scrolled, page: pageScroll } = await place(page);
  expect(inView).toBe(true);
  expect(scrolled).toBeGreaterThan(0);
  expect(pageScroll).toBe(0);
  expect(await positions()).toEqual([scrolled]);
});

test("the current nav item stays in view when a late font changes its width", async ({ page }) => {
  let loadFonts = () => {};
  const fontsAllowed = new Promise<void>((resolve) => (loadFonts = resolve));
  await page.route("**/*.woff2", async (route) => {
    await fontsAllowed;
    await route.continue();
  });
  const width = () => nav(page).evaluate((root) => root.scrollWidth);
  await page.goto("/#/states", { waitUntil: "commit" });
  await expect(nav(page)).toHaveAttribute("data-ready");
  expect((await place(page)).inView).toBe(true);
  const before = await width();

  loadFonts();
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(width).not.toBe(before);
  await expect.poll(async () => (await place(page)).inView).toBe(true);
});

test("the current nav item comes into view when it changes elsewhere, without moving the page", async ({
  page,
}) => {
  await page.goto("/#/dashboard");
  await expect(nav(page)).toHaveAttribute("data-ready");
  await page.evaluate(() => window.scrollTo(0, 200));
  await page.evaluate(() => (window.location.hash = "#/states"));
  await expect.poll(async () => (await place(page)).inView).toBe(true);
  expect((await place(page)).page).toBeGreaterThan(0);

  await page.evaluate(() => (window.location.hash = "#/dashboard"));
  await expect.poll(async () => (await place(page)).inView).toBe(true);
});
