import { expect, test, type Locator, type Page } from "@playwright/test";

const circle = "::view-transition-new(root)";
const darkToggle = (page: Page) => page.getByRole("switch", { name: "Dark mode" });
const isDark = (page: Page) =>
  page.evaluate(() => document.documentElement.classList.contains("dark"));

async function open(page: Page) {
  await page.goto("/#/overview");
  await expect(darkToggle(page)).toBeVisible();
}

async function slowDown(page: Page) {
  await page.addStyleTag({
    content: ":root { --transition-duration-theme-change: 60s !important; }",
  });
}

async function holdCircleAt(page: Page, progress: number) {
  await page.waitForFunction(
    ({ pseudo, at }) => {
      const spread = document
        .getAnimations()
        .find((animation) => (animation.effect as KeyframeEffect).pseudoElement === pseudo);
      if (!spread) return false;
      spread.pause();
      spread.currentTime = Number(spread.effect!.getComputedTiming().duration) * at;
      return true;
    },
    { pseudo: circle, at: progress },
  );
  return page.evaluate((pseudo) => {
    const shape = getComputedStyle(document.documentElement, pseudo).clipPath;
    const [radius, x, y] = shape.match(/[\d.]+/g)!.map(Number);
    return { radius, x, y };
  }, circle);
}

const transitionPieces = (page: Page, finish = false) =>
  page.evaluate((finishing) => {
    const pieces = document
      .getAnimations()
      .filter((animation) =>
        (animation.effect as KeyframeEffect).pseudoElement?.startsWith("::view-transition"),
      );
    if (finishing) pieces.forEach((animation) => animation.finish());
    return pieces.length;
  }, finish);
const spreading = (page: Page) => transitionPieces(page);

async function finishCircle(page: Page) {
  await transitionPieces(page, true);
  await expect.poll(() => spreading(page)).toBe(0);
}

async function centreOf(control: Locator) {
  const box = (await control.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, width: box.width };
}

const viewports = {
  desktop: { width: 1280, height: 720 },
  mobile: { width: 390, height: 844 },
};

for (const [name, viewport] of Object.entries(viewports)) {
  for (const input of ["pointer", "keyboard"]) {
    test(`the ${input} opens each mode as a circle from the Toggle on ${name}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await open(page);
      await slowDown(page);
      const control = darkToggle(page);
      const centre = await centreOf(control);

      for (const dark of [true, false]) {
        if (input === "pointer") await page.mouse.click(centre.x, centre.y);
        else {
          await control.focus();
          await page.keyboard.press("Space");
        }
        const early = await holdCircleAt(page, 0.2);
        const late = await holdCircleAt(page, 0.6);
        expect(early.x).toBeCloseTo(centre.x, 0);
        expect(early.y).toBeCloseTo(centre.y, 0);
        expect(early.radius).toBeGreaterThan(0);
        expect(late.radius).toBeGreaterThan(early.radius);
        expect(await isDark(page)).toBe(dark);
        await finishCircle(page);
        await expect(control).toBeChecked({ checked: dark });
      }
    });
  }
}

for (const input of ["pointer", "label", "keyboard"]) {
  test(`pressing again with the ${input} mid-change turns back`, async ({ page }) => {
    const errors: Error[] = [];
    page.on("pageerror", (error) => errors.push(error));
    await open(page);
    await slowDown(page);
    const control = darkToggle(page);
    const centre = await centreOf(control);
    const label = await centreOf(page.getByText("Dark mode", { exact: true }));
    const press = async () => {
      if (input === "pointer") await page.mouse.click(centre.x, centre.y);
      else if (input === "label") await page.mouse.click(label.x - label.width / 2 + 5, label.y);
      else await page.keyboard.press("Space");
    };
    await control.focus();

    for (const dark of [true, false, true]) {
      await press();
      await expect.poll(() => isDark(page)).toBe(dark);
      await holdCircleAt(page, 0.3);
    }
    await finishCircle(page);
    expect(await isDark(page)).toBe(true);
    await expect(control).toBeChecked();
    expect(errors).toEqual([]);
  });
}

test("presses that land before the circle starts all count", async ({ page }) => {
  const errors: Error[] = [];
  page.on("pageerror", (error) => errors.push(error));
  await open(page);
  const control = darkToggle(page);
  const pressTimes = (count: number) =>
    control.evaluate(async (el: HTMLElement, times) => {
      for (let i = 0; i < times; i++) el.click();
      await new Promise((resolve) => setTimeout(resolve));
    }, count);

  await pressTimes(3);
  await expect(control).toBeChecked();
  await expect.poll(() => isDark(page)).toBe(true);
  await pressTimes(2);
  await expect.poll(() => spreading(page)).toBe(0);
  await expect(control).toBeChecked();
  expect(await isDark(page)).toBe(true);
  expect(errors).toEqual([]);
});

const hueOf = (page: Page) =>
  page.evaluate(() =>
    Number(getComputedStyle(document.documentElement).getPropertyValue("--theme-hue")),
  );

async function chooseHue(page: Page, name: string) {
  await page.getByRole("button", { name: "Tweak theme" }).click();
  await page.getByRole("button", { name: `Hue ${name}` }).click();
}

test("a new hue blends in from the old one, the short way round", async ({ page }) => {
  await open(page);
  await page.addStyleTag({
    content: ":root { --transition-duration-hue-change: 60s !important; }",
  });
  expect(await hueOf(page)).toBe(325);
  await chooseHue(page, "Rose");
  const midway = await page.evaluate(() => {
    const [blend] = document.documentElement.getAnimations();
    blend.pause();
    blend.currentTime = 10_000;
    return Number(getComputedStyle(document.documentElement).getPropertyValue("--theme-hue"));
  });
  expect(midway).toBeGreaterThan(325);
  expect(midway).toBeLessThan(365);
  await page.evaluate(() => document.documentElement.getAnimations()[0].finish());
  expect((await hueOf(page)) % 360).toBe(5);
});

const pressAndLook = (control: Locator) =>
  control.evaluate(async (el: HTMLElement) => {
    el.click();
    await new Promise((resolve) => setTimeout(resolve));
    return document.documentElement.classList.contains("dark");
  });

test("the mode changes at once where view transitions are missing", async ({ page }) => {
  await page.addInitScript(() => {
    delete (Document.prototype as Partial<Document>).startViewTransition;
  });
  await open(page);
  expect(await pressAndLook(darkToggle(page))).toBe(true);
  expect(await pressAndLook(darkToggle(page))).toBe(false);
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("the hue changes at once", async ({ page }) => {
    await open(page);
    await chooseHue(page, "Indigo");
    expect(await hueOf(page)).toBe(265);
  });

  test("the mode changes at once, with no view transition", async ({ page }) => {
    await page.addInitScript(() => {
      document.startViewTransition = () => {
        throw new Error("a view transition started");
      };
    });
    const errors: Error[] = [];
    page.on("pageerror", (error) => errors.push(error));
    await open(page);
    expect(await pressAndLook(darkToggle(page))).toBe(true);
    expect(await pressAndLook(darkToggle(page))).toBe(false);
    expect(errors).toEqual([]);
  });
});
