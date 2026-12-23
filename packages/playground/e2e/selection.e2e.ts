import { expect, test, type Page } from "@playwright/test";
import { slowMotion } from "./motion";
import {
  boxWithin,
  countMoves,
  holdNextMove,
  isMoving,
  selectionBox,
  selectionOpacity,
  type Box,
} from "./selection";

const selections = [
  {
    name: "Sidebar",
    path: "/#/dashboard",
    axis: ["top", "bottom"],
    group: (page: Page) => page.getByRole("navigation", { name: "Main" }),
    role: "link",
    from: "Dashboard",
    to: "Overview",
  },
  {
    name: "Tabs",
    path: "/#/dashboard",
    axis: ["left", "right"],
    group: (page: Page) =>
      page.getByRole("tablist", { name: "Deploy filter" }),
    role: "tab",
    from: /All/,
    to: /Failed/,
  },
  {
    name: "SegmentedControl",
    path: "/#/dashboard",
    axis: ["left", "right"],
    group: (page: Page) =>
      page.getByRole("radiogroup", { name: "Time range" }),
    role: "radio",
    from: "24h",
    to: "30d",
  },
] as const;

const isAt = (shape: Box, item: Box, axis: readonly (keyof Box)[]) =>
  axis.every((edge) => Math.abs(shape[edge] - item[edge]) < 1);

for (const { name, path, axis, group, role, from, to } of selections) {
  const [start, end] = axis;

  test.describe(name, () => {
    for (const [direction, origin, target] of [
      ["forwards", from, to],
      ["back", to, from],
    ] as const) {
      test(`the selection stretches ${direction} to the chosen item`, async ({ page }) => {
        await page.goto(path);
        const root = group(page);
        const first = root.getByRole(role, { name: origin });
        const last = root.getByRole(role, { name: target });
        const rests = (item: Box) =>
          expect
            .poll(
              async () =>
                !(await isMoving(root)) &&
                isAt(await selectionBox(root), item, axis),
            )
            .toBe(true);
        await first.click();
        const before = await boxWithin(first, root);
        const after = await boxWithin(last, root);
        await rests(before);

        const move = await holdNextMove(root, 100);
        await last.click();
        await move.held();

        const midway = await selectionBox(root);
        const [leading, trailing] =
          direction === "forwards" ? [end, start] : [start, end];
        const travelled = (edge: keyof Box) =>
          (midway[edge] - before[edge]) / (after[edge] - before[edge]);
        expect(travelled(trailing)).toBeGreaterThan(0.05);
        expect(travelled(leading)).toBeLessThan(1);
        expect(travelled(leading)).toBeGreaterThan(travelled(trailing) + 0.1);

        await move.release();
        await rests(after);
      });
    }

    test("the first render shows the selection in place, even when fonts load late", async ({
      page,
    }) => {
      const moves = await countMoves(page);
      let loadFonts = () => {};
      const fontsAllowed = new Promise<void>((resolve) => {
        loadFonts = resolve;
      });
      await page.route("**/*.woff2", async (route) => {
        await fontsAllowed;
        await route.continue();
      });
      await page.goto(path, { waitUntil: "commit" });
      const root = group(page);
      const current = root.locator(
        ":is([aria-current=page], [aria-selected=true], [aria-checked=true])",
      );
      await root.waitFor();
      await expect(root).toHaveAttribute("data-ready");
      const inPlace = async () =>
        isAt(await selectionBox(root), await boxWithin(current, root), axis);
      expect(await inPlace()).toBe(true);

      loadFonts();
      await page.evaluate(() => document.fonts.ready);
      await expect.poll(inPlace).toBe(true);
      await expect(root).toHaveAttribute("data-ready");
      expect(await moves()).toBe(0);
    });

    test("the selection follows a layout change without animating", async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1100, height: 720 });
      const moves = await countMoves(page);
      await page.goto(path);
      const root = group(page);
      await root.getByRole(role, { name: to }).click();
      const inPlace = async () =>
        !(await isMoving(root)) &&
        isAt(
          await selectionBox(root),
          await boxWithin(root.getByRole(role, { name: to }), root),
          axis,
        );
      await expect.poll(inPlace).toBe(true);
      const before = await moves();
      expect(before).toBeGreaterThan(0);

      await page.setViewportSize({ width: 600, height: 720 });
      await expect.poll(inPlace).toBe(true);
      await expect(root).toHaveAttribute("data-ready");
      expect(await moves()).toBe(before);
    });

    test("under reduced motion the selection changes at once", async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      const moves = await countMoves(page);
      await page.goto(path);
      const root = group(page);
      const target = root.getByRole(role, { name: to });
      await target.click();
      await expect
        .poll(async () =>
          isAt(await selectionBox(root), await boxWithin(target, root), axis),
        )
        .toBe(true);
      expect(await moves()).toBe(0);
    });
  });
}

const { slowDown, hold, finish } = slowMotion("reveal-fade");

test("the selection fades out where it was when nothing is current, and fades back in", async ({ page }) => {
  await page.goto("/#/dashboard");
  const nav = page.getByRole("navigation", { name: "Main" });
  await expect(nav).toHaveAttribute("data-ready");
  await slowDown(page);
  const link = nav.getByRole("link", { name: "Dashboard" });
  const setCurrent = (current: boolean) =>
    link.evaluate((el, on) => {
      if (on) el.setAttribute("aria-current", "page");
      else el.removeAttribute("aria-current");
    }, current);
  const place = await selectionBox(nav);

  await setCurrent(false);
  await hold(page, 0.1);
  const leaving = await selectionOpacity(nav);
  expect(leaving).toBeGreaterThan(0);
  expect(leaving).toBeLessThan(1);
  expect(await selectionBox(nav)).toEqual(place);
  await finish(page);
  expect(await selectionOpacity(nav)).toBe(0);

  await setCurrent(true);
  await hold(page, 0.1);
  const arriving = await selectionOpacity(nav);
  expect(arriving).toBeGreaterThan(0);
  expect(arriving).toBeLessThan(1);
  await finish(page);
  expect(await selectionOpacity(nav)).toBe(1);
  expect(await selectionBox(nav)).toEqual(place);
});
