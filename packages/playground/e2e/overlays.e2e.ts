import { expect, test, type Locator, type Page } from "@playwright/test";

const slow = 60_000;

async function slowOverlays(page: Page) {
  await page.locator("html").evaluate((root, slow) => {
    root.style.setProperty("--transition-duration-overlay-in", `${slow}ms`);
    root.style.setProperty("--transition-duration-overlay-out", `${slow}ms`);
  }, slow);
}

/** Holds every running overlay motion at a point between its start (0) and end (1). */
async function hold(page: Page, progress: number) {
  const held = await page.evaluate(
    ({ progress, slow }) => {
      const running = document
        .getAnimations()
        .filter((a) => a.effect?.getComputedTiming().duration === slow);
      for (const animation of running) {
        animation.pause();
        animation.currentTime = progress * slow;
      }
      return running.length;
    },
    { progress, slow },
  );
  expect(held).toBeGreaterThan(0);
}

async function finish(page: Page) {
  await page.evaluate((slow) => {
    for (const animation of document.getAnimations())
      if (animation.effect?.getComputedTiming().duration === slow)
        animation.finish();
  }, slow);
}

const look = (overlay: Locator) =>
  overlay.evaluate((el) => {
    const { left, right, top, bottom, width, height } =
      el.getBoundingClientRect();
    return {
      opacity: Number(getComputedStyle(el).opacity),
      rise: parseFloat(getComputedStyle(el).translate.split(" ")[1] ?? "0"),
      left,
      right,
      top,
      bottom,
      width,
      height,
      middle: (top + bottom) / 2,
    };
  });

const corners = (overlay: Locator) =>
  overlay.evaluate((el) => {
    const style = getComputedStyle(el);
    return [
      style.borderTopLeftRadius,
      style.borderTopRightRadius,
      style.borderBottomRightRadius,
      style.borderBottomLeftRadius,
    ];
  });

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });

const overlays = [
  {
    kind: "dialog",
    path: "/#/list",
    trigger: (page: Page) => button(page, "New service"),
    overlay: (page: Page) => page.getByRole("dialog", { name: "New service" }),
  },
  {
    kind: "menu",
    path: "/#/list",
    trigger: (page: Page) => button(page, "View"),
    overlay: (page: Page) => page.getByRole("menu"),
  },
  {
    kind: "popover",
    path: "/#/list",
    trigger: (page: Page) => button(page, "About search"),
    overlay: (page: Page) => page.getByRole("dialog", { name: "About search" }),
  },
  {
    kind: "select",
    path: "/#/settings",
    trigger: (page: Page) => page.getByRole("combobox").first(),
    overlay: (page: Page) => page.getByRole("listbox"),
  },
];

for (const { kind, path, trigger, overlay } of overlays) {
  test(`a ${kind} fades, scales and rises in, then leaves the same way`, async ({
    page,
  }) => {
    await page.goto(path);
    await slowOverlays(page);
    await trigger(page).click();
    const surface = overlay(page);
    await surface.waitFor({ state: "attached" });

    await hold(page, 0);
    const start = await look(surface);
    await hold(page, 0.1);
    const opening = await look(surface);
    await finish(page);
    const open = await look(surface);

    expect(start.opacity).toBe(0);
    expect(opening.opacity).toBeGreaterThan(0);
    expect(opening.opacity).toBeLessThan(1);
    expect(open.opacity).toBe(1);
    expect(start.width / open.width).toBeCloseTo(0.97, 2);
    expect(opening.width).toBeGreaterThan(start.width);
    expect(opening.width).toBeLessThan(open.width);
    expect(start.rise).toBe(6);
    expect(open.rise).toBe(0);

    await page.keyboard.press("Escape");
    await expect(surface).toHaveAttribute("data-state", "closed");
    await hold(page, 0);
    expect(await look(surface)).toEqual(open);
    await hold(page, 0.6);
    const closing = await look(surface);
    expect(closing.opacity).toBeGreaterThan(0);
    expect(closing.opacity).toBeLessThan(1);
    expect(closing.width).toBeLessThan(open.width);
    await finish(page);
    await expect(surface).toHaveCount(0);
    await expect(trigger(page)).toBeFocused();
  });
}

test("a dialog closed while opening leaves from where it is", async ({
  page,
}) => {
  await page.goto("/#/list");
  await slowOverlays(page);
  await button(page, "New service").click();
  const dialog = page.getByRole("dialog", { name: "New service" });
  await dialog.waitFor({ state: "attached" });
  await hold(page, 0.1);
  const opening = await look(dialog);

  await page.keyboard.press("Escape");
  await expect(dialog).toHaveAttribute("data-state", "closed");
  await hold(page, 0);
  const turned = await look(dialog);
  expect(turned.opacity).toBeCloseTo(opening.opacity, 2);
  expect(turned.width).toBeCloseTo(opening.width, 0);
  expect(turned.top).toBeCloseTo(opening.top, 0);

  await finish(page);
  await expect(dialog).toHaveCount(0);
  await expect(button(page, "New service")).toBeFocused();
});

test("a sheet keeps its content until it has closed", async ({ page }) => {
  await page.goto("/#/list");
  await slowOverlays(page);
  await button(page, "View billing").press("Enter");
  const sheet = page.getByRole("dialog", { name: "billing" });
  await sheet.waitFor({ state: "attached" });
  await hold(page, 0.1);
  const opening = await look(sheet);
  await finish(page);
  const open = await look(sheet);
  const content = await sheet.innerText();
  expect(opening.left).toBeGreaterThan(open.left);
  expect(content).toContain("Region");

  await page.keyboard.press("Escape");
  await expect(sheet).toHaveAttribute("data-state", "closed");
  await hold(page, 0.6);
  expect((await look(sheet)).left).toBeGreaterThan(open.left);
  expect(await sheet.innerText()).toBe(content);

  await finish(page);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(button(page, "View billing")).toBeFocused();
});

test("a sheet closed while opening leaves from where it is", async ({
  page,
}) => {
  await page.goto("/#/list");
  await slowOverlays(page);
  await button(page, "View billing").click();
  const sheet = page.getByRole("dialog", { name: "billing" });
  await sheet.waitFor({ state: "attached" });
  await hold(page, 0.1);
  const opening = await look(sheet);

  await page.keyboard.press("Escape");
  await expect(sheet).toHaveAttribute("data-state", "closed");
  await hold(page, 0);
  expect((await look(sheet)).left).toBeCloseTo(opening.left, 0);
  await finish(page);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("a dialog floats in the middle, and docks to the bottom on mobile", async ({
  page,
}) => {
  await page.goto("/#/list");
  await button(page, "New service").click();
  const dialog = page.getByRole("dialog", { name: "New service" });
  await expect
    .poll(async () => (await look(dialog)).middle)
    .toBeCloseTo(page.viewportSize()!.height / 2, 0);
  expect(await corners(dialog)).toEqual(["28px", "28px", "28px", "28px"]);

  await page.setViewportSize({ width: 390, height: 700 });
  await expect
    .poll(async () => {
      const { left, right, bottom } = await look(dialog);
      return { left, right, bottom };
    })
    .toEqual({ left: 0, right: 390, bottom: 700 });
  expect(await corners(dialog)).toEqual(["28px", "28px", "0px", "0px"]);
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("overlays open and close at once", async ({ page }) => {
    await page.goto("/#/list");
    const moving = () => page.evaluate(() => document.getAnimations().length);
    const triggers = [
      ["New service", "New service"],
      ["Activity", "Recent activity"],
      ["About search", "About search"],
    ] as const;
    for (const [trigger, name] of triggers) {
      await button(page, trigger).click();
      const overlay = page.getByRole("dialog", { name });
      await overlay.waitFor();
      expect(await moving()).toBe(0);
      expect((await look(overlay)).opacity).toBe(1);

      const left = await overlay.evaluate(async (el) => {
        el.dispatchEvent(
          new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
        );
        await new Promise((resolve) => setTimeout(resolve));
        return el.isConnected;
      });
      expect(left).toBe(false);
      await expect(button(page, trigger)).toBeFocused();
    }
  });
});
