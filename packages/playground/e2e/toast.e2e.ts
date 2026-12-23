import { expect, test, type Locator, type Page } from "@playwright/test";

type Box = { top: number; bottom: number; left: number; width: number; height: number };
type Frame = Record<string, { surface: Box; radius: number; content: number; opacity: number }>;

const toasts = (page: Page) => page.getByRole("region", { name: /Notifications/ }).getByRole("listitem");
const toastNamed = (page: Page, title: string) => toasts(page).filter({ hasText: title });
const trigger = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).first();
const dismissButton = (toast: Locator) => toast.getByRole("button", { name: "Dismiss notification" });

/** Clicks a control and freezes the motion it starts before a frame can pass, then reads the toasts at each time. */
async function step(control: Locator, times: number[], finish = true): Promise<Frame[]> {
  return control.evaluate(
    async (el, { times, finish }) => {
      const read = () => {
        const frame: Frame = {};
        for (const item of document.querySelectorAll<HTMLElement>("[role=region] li")) {
          const surface = item.querySelector<HTMLElement>("[data-slot=toast-surface]")!;
          const { top, bottom, left, width, height } = surface.getBoundingClientRect();
          const title = item.querySelector<HTMLElement>("[data-slot=toast-title]")!;
          let content = 1;
          for (let node: HTMLElement = title; node !== item; node = node.parentElement!) content *= Number(getComputedStyle(node).opacity);
          frame[title.textContent!] = {
            surface: { top, bottom, left, width, height },
            radius: parseFloat(getComputedStyle(surface).borderTopLeftRadius),
            content,
            opacity: Number(getComputedStyle(item).opacity),
          };
        }
        return frame;
      };
      const motion = () =>
        document.getAnimations().filter((animation) => {
          const target = (animation.effect as KeyframeEffect).target;
          return target?.closest("[role=region] li") && Number(animation.effect!.getComputedTiming().endTime) <= 1000;
        });

      (el as HTMLElement).click();
      await Promise.resolve();
      const running = motion();
      running.forEach((animation) => animation.pause());
      const frames = times.map((time) => {
        running.forEach((animation) => (animation.currentTime = time));
        return read();
      });
      if (finish) running.forEach((animation) => animation.finish());
      return frames;
    },
    { times, finish },
  );
}

test.beforeEach(async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  await expect(trigger(page, "success")).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await page.clock.pauseAt(Date.now() + 60_000);
});

test("a toast rises as a pill, then widens before its message shows", async ({ page }) => {
  const [start, risen, message, end] = (await step(trigger(page, "success"), [0, 100, 170, 400])).map((frame) => frame["Library synced"]!);

  expect(start!.surface.top).toBeGreaterThan(risen!.surface.top + 20);
  expect(risen!.surface.width).toBeLessThan(end!.surface.width / 2);
  expect(risen!.surface.width).toBeGreaterThan(risen!.surface.height * 1.5);
  expect(risen!.radius).toBeGreaterThanOrEqual(risen!.surface.height / 2 - 0.5);
  expect(message!.surface.width).toBeGreaterThan(risen!.surface.width);
  expect(message!.content).toBe(0);
  expect(end!.radius).toBe(22);
  expect(end!.content).toBeGreaterThan(0.9);

  await expect(toastNamed(page, "Library synced")).toBeInViewport({ ratio: 1 });
});

test("a toast leaves within 200ms, narrowing as it fades", async ({ page }) => {
  await step(trigger(page, "success"), []);
  const [start, middle, end] = (await step(dismissButton(toastNamed(page, "Library synced")), [0, 80, 199])).map((frame) => frame["Library synced"]!);

  expect(start!.opacity).toBe(1);
  expect(middle!.surface.width).toBeLessThan(start!.surface.width);
  expect(middle!.opacity).toBeLessThan(1);
  expect(end!.opacity).toBeLessThan(0.05);
  await expect(toasts(page)).toHaveCount(0);
});

test("a toast dismissed while arriving leaves from where it is", async ({ page }) => {
  const [arriving] = await step(trigger(page, "success"), [180], false);
  const [leaving] = await step(dismissButton(toastNamed(page, "Library synced")), [0]);

  const before = arriving!["Library synced"]!;
  const after = leaving!["Library synced"]!;
  expect(after.surface.top).toBeCloseTo(before.surface.top, 0);
  expect(after.surface.width).toBeCloseTo(before.surface.width, 0);
  expect(after.content).toBeCloseTo(before.content, 1);
  await expect(toasts(page)).toHaveCount(0);
});

test("toasts already showing slide up for a new one and down when one leaves", async ({ page }) => {
  await step(trigger(page, "success"), []);
  const [before] = await step(trigger(page, "error"), [0, 80, 400]).then(async (frames) => {
    const tops = frames.map((frame) => frame["Library synced"]!.surface.top);
    expect(tops[0]! - tops[1]!).toBeGreaterThan(1);
    expect(tops[1]! - tops[2]!).toBeGreaterThan(1);
    return [frames[2]!];
  });
  expect(before!["Library synced"]!.surface.bottom).toBeLessThan(before!["Sync failed"]!.surface.top);

  const leaving = await step(dismissButton(toastNamed(page, "Sync failed")), [0, 60, 199]);
  const tops = leaving.map((frame) => frame["Library synced"]!.surface.top);
  expect(tops[0]).toBeCloseTo(before!["Library synced"]!.surface.top, 0);
  expect(tops[1]! - tops[0]!).toBeGreaterThan(1);
  expect(tops[2]! - tops[1]!).toBeGreaterThan(1);
});

test("a toast over the limit leaves with the same motion instead of vanishing", async ({ page }) => {
  await step(trigger(page, "Stack of four"), []);
  await expect(toasts(page)).toHaveCount(4);

  const [start, middle] = await step(trigger(page, "default"), [0, 80]);

  expect(start!["Library synced"]!.opacity).toBe(1);
  expect(middle!["Library synced"]!.opacity).toBeLessThan(1);
  await expect(toastNamed(page, "Library synced")).toHaveCount(0);
  await expect(toasts(page)).toHaveCount(4);
});

test("four toasts fired together end up apart and inside the window", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  const [end] = await step(trigger(page, "Stack of four"), [400]);
  const boxes = Object.values(end!).map(({ surface }) => surface);

  expect(boxes).toHaveLength(4);
  boxes.slice(1).forEach((box, index) => expect(box.top).toBeGreaterThanOrEqual(boxes[index]!.bottom + 7));
  expect(boxes.at(-1)!.bottom).toBeLessThanOrEqual(720);
  expect(Math.min(...boxes.map(({ left }) => left))).toBeGreaterThanOrEqual(0);
});

test("hovering holds a toast open until the pointer leaves", async ({ page }) => {
  await step(trigger(page, "success"), []);
  const toast = toastNamed(page, "Library synced");
  const countdown = () =>
    toast.getByTestId("toast-countdown").evaluate((el) => el.getAnimations().find((animation) => "animationName" in animation)!.playState);

  await toast.hover();
  await expect.poll(countdown).toBe("paused");
  await page.clock.runFor(10_000);
  await expect(toast).toBeVisible();

  await page.mouse.move(0, 0);
  await expect.poll(countdown).toBe("running");
  await page.clock.runFor(6_000);
  await expect(toast).toHaveCount(0);
});

test("swiping right dismisses a toast, and a short swipe puts it back", async ({ page }) => {
  await step(trigger(page, "success"), []);
  const toast = toastNamed(page, "Library synced");
  const rest = (await toast.boundingBox())!;
  const grab = { x: rest.x + 60, y: rest.y + 20 };
  const swipe = async (distance: number) => {
    await page.mouse.move(grab.x, grab.y);
    await page.mouse.down();
    await page.mouse.move(grab.x + distance / 2, grab.y, { steps: 3 });
    await page.mouse.move(grab.x + distance, grab.y, { steps: 3 });
  };

  await swipe(30);
  await expect.poll(async () => (await toast.boundingBox())!.x).toBeGreaterThan(rest.x + 20);
  await page.mouse.up();
  await expect.poll(async () => (await toast.boundingBox())!.x).toBeCloseTo(rest.x, 0);

  await swipe(120);
  await page.mouse.up();
  await expect(toast).toHaveCount(0);
});

test("a toast reached by keyboard shows a focus ring", async ({ page }) => {
  await step(trigger(page, "success"), []);
  const toast = toastNamed(page, "Library synced");
  const surface = toast.locator("[data-slot=toast-surface]");
  const shadow = () => surface.evaluate((el) => getComputedStyle(el).boxShadow);
  const resting = await shadow();

  await page.keyboard.press("F8");
  await page.keyboard.press("Tab");
  await expect(toast).toBeFocused();
  await expect.poll(shadow).not.toBe(resting);
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("a toast appears in place and goes at once", async ({ page }) => {
    const [start] = await step(trigger(page, "success"), [0], false);
    const [end] = await step(trigger(page, "error"), [0], false);
    expect(start!["Library synced"]!.content).toBe(1);
    expect(start!["Library synced"]!.surface.width).toBe(end!["Sync failed"]!.surface.width);
    expect(end!["Library synced"]!.surface.bottom).toBeLessThan(end!["Sync failed"]!.surface.top);

    const [left] = await step(dismissButton(toastNamed(page, "Sync failed")), [0], false);
    expect(Object.keys(left!)).toEqual(["Library synced"]);
  });
});
