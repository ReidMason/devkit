import { expect, test, type Locator, type Page } from "@playwright/test";

type Outline = { pieces: number; roundness: number };
type Box = { x: number; y: number; width: number; height: number };

const overhang = 3;

/** Separate pieces painted by each element, and how much of the circle around them they fill. */
async function outlinesOf(within: Locator, dots: Locator[]): Promise<Outline[]> {
  await within.scrollIntoViewIfNeeded();
  const frame = (await within.boundingBox())!;
  const crops: Box[] = [];
  for (const dot of dots) {
    const box = (await dot.boundingBox())!;
    crops.push({
      x: box.x - frame.x - overhang,
      y: box.y - frame.y - overhang,
      width: box.width + overhang * 2,
      height: box.height + overhang * 2,
    });
  }
  const png = (await within.screenshot()).toString("base64");
  return within.page().evaluate(
    async ({ data, crops, frameWidth }) => {
      const image = new Image();
      image.src = `data:image/png;base64,${data}`;
      await image.decode();
      const scale = image.width / frameWidth;

      return crops.map((crop) => {
        const canvas = document.createElement("canvas");
        const width = (canvas.width = Math.round(crop.width * scale));
        const height = (canvas.height = Math.round(crop.height * scale));
        const context = canvas.getContext("2d")!;
        context.drawImage(image, -crop.x * scale, -crop.y * scale);
        const { data: bytes } = context.getImageData(0, 0, width, height);
        const contrast = (i: number) =>
          Math.hypot(...[0, 1, 2].map((c) => bytes[i * 4 + c] - bytes[c]));

        const pixels = Array.from({ length: width * height }, (_, i) => i);
        const strongest = Math.max(...pixels.map(contrast));
        if (strongest < 40) return { pieces: 0, roundness: 0 };
        const painted = new Set(pixels.filter((i) => contrast(i) > strongest / 2));

        const xs = [...painted].map((i) => i % width);
        const ys = [...painted].map((i) => Math.floor(i / width));
        const across = Math.max(
          Math.max(...xs) - Math.min(...xs) + 1,
          Math.max(...ys) - Math.min(...ys) + 1,
        );
        const roundness = painted.size / (Math.PI * (across / 2) ** 2);

        let pieces = 0;
        while (painted.size > 0) {
          const queue = [painted.values().next().value!];
          let size = 0;
          while (queue.length > 0) {
            const i = queue.pop()!;
            if (!painted.delete(i)) continue;
            size++;
            if (i % width > 0) queue.push(i - 1);
            if (i % width < width - 1) queue.push(i + 1);
            queue.push(i - width, i + width);
          }
          if (size > 4) pieces++;
        }
        return { pieces, roundness };
      });
    },
    { data: png, crops, frameWidth: frame.width },
  );
}

const shapes = {
  neutral: "whole",
  primary: "whole",
  success: "whole",
  info: "whole",
  warning: "budding",
  destructive: "split",
} as const;

const shapeOf = ({ pieces, roundness }: Outline) => {
  if (pieces === 2) return "split";
  if (pieces !== 1) return `${pieces} pieces`;
  if (roundness > 0.93) return "whole";
  return roundness < 0.85 ? "budding" : `unclear (${roundness})`;
};

async function expectStatusShapes(page: Page) {
  const section = page.locator("section", {
    has: page.getByRole("heading", { name: "StatusDot", exact: true }),
  });
  const names = Object.keys(shapes);
  const dots = (["first", "last"] as const).flatMap((mode) =>
    names.map((name) =>
      section.getByText(name, { exact: true })[mode]().locator("span").first(),
    ),
  );
  await expect(async () => {
    const seen = (await outlinesOf(section, dots)).map(shapeOf);
    const byName = (from: number) =>
      Object.fromEntries(names.map((name, i) => [name, seen[from + i]]));
    expect({ light: byName(0), dark: byName(names.length) }).toEqual({
      light: shapes,
      dark: shapes,
    });
  }).toPass({ timeout: 60_000 });
}

test.use({ deviceScaleFactor: 4 });

test.beforeEach(async ({ page }) => {
  test.slow();
  await page.goto("/");
});

test("status dots differ by shape as well as colour", async ({ page }) => {
  await expectStatusShapes(page);
});

test("status dots keep their shapes without the merge filter", async ({ page }) => {
  await page.evaluate(() =>
    document.querySelectorAll("filter").forEach((filter) => filter.remove()),
  );
  await expectStatusShapes(page);
});

test("a pulsing status dot is still under reduced motion", async ({ page }) => {
  const dot = page.getByRole("img", { name: "Server online" }).first();
  const running = () =>
    dot.evaluate((el) => el.getAnimations({ subtree: true }).length);
  await expect.poll(running).toBe(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(running).toBe(0);
  await expect(dot).toBeVisible();
  await expect(dot.locator("[data-pulse]")).toBeHidden();
});
