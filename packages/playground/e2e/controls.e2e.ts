import { expect, test, type Locator } from "@playwright/test";

type Frame = { left: number; width: number; flood: string };

async function flipAndRecord(toggle: Locator): Promise<Frame[]> {
  return toggle.evaluate(async (track: HTMLElement) => {
    const thumb = track.querySelector("span")!;
    const frames: Frame[] = [];
    const record = () => {
      const { left, width } = thumb.getBoundingClientRect();
      frames.push({
        left: left - track.getBoundingClientRect().left,
        width,
        flood: getComputedStyle(track, "::before").clipPath,
      });
    };
    record();
    const flipped = new Promise((resolve) =>
      new MutationObserver(resolve).observe(track, { attributeFilter: ["data-state"] }),
    );
    track.click();
    // under load the next frame can land after the transition has ended
    await flipped;
    const animations = track.getAnimations({ subtree: true });
    animations.forEach((animation) => animation.pause());
    for (const time of [40, 80, 120, 160]) {
      animations.forEach((animation) => (animation.currentTime = time));
      record();
    }
    animations.forEach((animation) => animation.finish());
    record();
    return frames;
  });
}

async function isPill(button: Locator) {
  return button.evaluate(
    (el) =>
      parseFloat(getComputedStyle(el).borderTopLeftRadius) >=
      el.getBoundingClientRect().height / 2,
  );
}

test("a toggle's thumb stretches across while its colour floods out", async ({
  page,
}) => {
  await page.goto("/#/settings");
  const frames = await flipAndRecord(
    page.getByRole("switch", { name: "Deploy notifications" }),
  );
  const first = frames[0];
  const last = frames[frames.length - 1];

  expect(first).toMatchObject({ left: 22, width: 24 });
  expect(last).toMatchObject({ left: 2, width: 24 });
  expect(Math.max(...frames.map((frame) => frame.width))).toBeGreaterThan(26);
  expect(new Set(frames.map((frame) => frame.flood)).size).toBeGreaterThan(2);
});

test("a slider's fill stays with the thumb as the pointer drags it", async ({
  page,
}) => {
  await page.goto("/#/settings");
  const thumb = page.getByRole("slider", { name: "Concurrent deploys" });
  await thumb.scrollIntoViewIfNeeded();
  const start = (await thumb.boundingBox())!;
  const y = start.y + start.height / 2;
  await page.mouse.move(start.x + start.width / 2, y);
  await page.mouse.down();

  for (const distance of [40, 160, 80]) {
    const pointer = start.x + distance;
    await page.mouse.move(pointer, y);
    const { fillEnd, left, right, halfStep } = await thumb.evaluate((el) => {
      const root = el.closest("[data-orientation]:has(> [data-orientation])")!;
      const range = root.querySelector(
        ":scope > [data-orientation] > [data-orientation]",
      )!;
      const { left, right } = el.getBoundingClientRect();
      return {
        fillEnd: range.getBoundingClientRect().right,
        left,
        right,
        halfStep: root.getBoundingClientRect().width / 9 / 2,
      };
    });
    expect(fillEnd).toBeGreaterThan(left);
    expect(fillEnd).toBeLessThan(right);
    expect(Math.abs((left + right) / 2 - pointer)).toBeLessThan(halfStep + 12);
  }
  expect(await thumb.getAttribute("aria-valuenow")).not.toBe("4");
  await page.mouse.up();
});

test("buttons and chips are pills, and a held button presses in", async ({
  page,
}) => {
  await page.goto("/#/list");
  expect(
    await isPill(page.getByRole("button", { name: "Healthy", exact: true })),
  ).toBe(true);

  await page.goto("/#/settings");
  const save = page.getByRole("button", { name: "Save changes" });
  expect(await isPill(save)).toBe(true);
  await save.hover();
  await page.mouse.down();
  await expect(save).toHaveCSS("scale", "0.97");
  await page.mouse.up();
  await expect(save).toHaveCSS("scale", "none");
});

test("a button that opens an overlay keeps its size while pressed", async ({ page }) => {
  await page.goto("/#/list");
  for (const name of ["View", "About search", "New service"]) {
    await test.step(name, async () => {
      const opener = (await page
        .getByRole("button", { name, exact: true })
        .elementHandle())!;
      const size = await opener.evaluate((el) => el.getBoundingClientRect().width);
      await opener.hover();
      await page.mouse.down();
      const pressed = await opener.evaluate((el) => {
        el.getAnimations().forEach((animation) => animation.finish());
        return { active: el.matches(":active"), width: el.getBoundingClientRect().width };
      });
      expect(pressed).toEqual({ active: true, width: size });
      await page.mouse.up();
      await expect(page.locator("[role=menu], [role=dialog]")).toHaveCount(1);
      await page.keyboard.press("Escape");
      await expect(page.locator("[role=menu], [role=dialog]")).toHaveCount(0);
    });
  }
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("a toggle flips at once", async ({ page }) => {
    await page.goto("/#/settings");
    const frames = await flipAndRecord(
      page.getByRole("switch", { name: "Deploy notifications" }),
    );
    for (const frame of frames.slice(1))
      expect(frame).toMatchObject({ left: 2, width: 24 });
    expect(new Set(frames.slice(1).map((frame) => frame.flood)).size).toBe(1);
  });

  test("a held button keeps its size and changes colour at once", async ({
    page,
  }) => {
    await page.goto("/#/settings");
    const save = page.getByRole("button", { name: "Save changes" });
    await save.hover();
    await page.mouse.down();
    expect(
      await save.evaluate((el) => ({
        scale: getComputedStyle(el).scale,
        animations: el.getAnimations().length,
      })),
    ).toEqual({ scale: "none", animations: 0 });
    await page.mouse.up();
  });
});
