import { expect, test, type Page } from "@playwright/test";
import {
  boxWithin,
  countMoves,
  holdNextMove,
  isMoving,
  selectionBox,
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
    path: "/",
    axis: ["left", "right"],
    group: (page: Page) =>
      page.getByRole("tablist", { name: "Sync sections" }).first(),
    role: "tab",
    from: /Queue/,
    to: /Failures/,
  },
  {
    name: "SegmentedControl",
    path: "/",
    axis: ["left", "right"],
    group: (page: Page) =>
      page.getByRole("radiogroup", { name: "Range" }).first(),
    role: "radio",
    from: "Week",
    to: "Year",
  },
] as const;

const isAt = (shape: Box, item: Box, axis: readonly (keyof Box)[]) =>
  axis.every((edge) => Math.abs(shape[edge] - item[edge]) < 1);

for (const { name, path, axis, group, role, from, to } of selections) {
  const [start, end] = axis;

  test.describe(name, () => {
    test("the selection stretches to the chosen item, in both directions", async ({
      page,
    }) => {
      await page.goto(path);
      const root = group(page);
      const first = root.getByRole(role, { name: from });
      const last = root.getByRole(role, { name: to });
      const rests = (item: Box) =>
        expect
          .poll(
            async () =>
              !(await isMoving(root)) &&
              isAt(await selectionBox(root), item, axis),
          )
          .toBe(true);
      await first.click();
      await rests(await boxWithin(first, root));

      for (const [origin, target] of [
        [first, last],
        [last, first],
      ]) {
        const from = await boxWithin(origin, root);
        const to = await boxWithin(target, root);
        const move = await holdNextMove(root, 100);
        await target.click();
        await move.held();

        const midway = await selectionBox(root);
        const forwards = from[start] < to[start];
        const [leading, trailing] = forwards ? [end, start] : [start, end];
        const travelled = (edge: keyof Box) =>
          (midway[edge] - from[edge]) / (to[edge] - from[edge]);
        expect(travelled(trailing)).toBeGreaterThan(0.05);
        expect(travelled(leading)).toBeLessThan(1);
        expect(travelled(leading)).toBeGreaterThan(travelled(trailing) + 0.1);

        await move.release();
        await rests(to);
      }
    });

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
