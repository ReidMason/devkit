import { expect, test, type Locator, type Page } from "@playwright/test";

const spinnerSizes = { sm: 12, md: 16, lg: 24 };

const loaders = (page: Page) => [
  ...Object.keys(spinnerSizes).map(
    (size) =>
      [
        `${size} Spinner`,
        page.getByRole("status", { name: `Loading ${size}` }),
      ] as const,
  ),
  [
    "Spinner in a loading Button",
    page
      .getByRole("button", { name: "Saving", exact: true })
      .locator("[data-spinner]"),
  ] as const,
  [
    "Progress without a value",
    page.getByRole("progressbar", { name: "Syncing library" }),
  ] as const,
];

async function strongPixels(loader: Locator): Promise<number> {
  const png = (await loader.screenshot()).toString("base64");
  return loader.page().evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext("2d")!;
    context.drawImage(image, 0, 0);
    const { data: bytes } = context.getImageData(0, 0, image.width, image.height);

    const linear = (c: number) =>
      c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    const luminances: number[] = [];
    const counts = new Map<number, number>();
    for (let i = 0; i < bytes.length; i += 4) {
      const [r, g, b] = [bytes[i], bytes[i + 1], bytes[i + 2]].map((v) =>
        linear(v / 255),
      );
      const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      luminances.push(luminance);
      counts.set(luminance, (counts.get(luminance) ?? 0) + 1);
    }
    const [[fill]] = [...counts].sort((a, b) => b[1] - a[1]);
    const strong = luminances.filter(
      (l) => (Math.max(l, fill) + 0.05) / (Math.min(l, fill) + 0.05) >= 3,
    );
    return strong.length / luminances.length;
  }, png);
}

const pass = 2200;

/** Holds the loader's motion part-way through a pass, after every delay has run out. Returns how many motions it holds. */
const holdAt = (loader: Locator, part: number) =>
  loader.evaluate(
    (root, time) => {
      const motions = root.getAnimations({ subtree: true });
      for (const motion of motions) {
        motion.pause();
        motion.currentTime = time;
      }
      return motions.length;
    },
    pass * (2 + part),
  );

const release = (loader: Locator) =>
  loader.evaluate((root) =>
    root.getAnimations({ subtree: true }).forEach((motion) => motion.play()),
  );

/** How far apart the droplets are, in droplet widths, at even steps through two passes. */
const dropletGaps = (loader: Locator) =>
  loader.evaluate((root, pass) => {
    const drops = [...root.querySelectorAll("circle, rect")];
    if (drops.length !== 2) throw new Error(`${drops.length} droplets`);
    const motions = root.getAnimations({ subtree: true });
    if (motions.length === 0 || motions.some((motion) => motion.playState !== "running"))
      throw new Error("the loader is not running");
    motions.forEach((motion) => motion.pause());
    const gaps: number[] = [];
    for (let step = 0; step < 80; step++) {
      motions.forEach((motion) => (motion.currentTime = pass * (1 + step / 40)));
      const [a, b] = drops.map((drop) => drop.getBoundingClientRect());
      const between = Math.hypot(
        a.x + a.width / 2 - b.x - b.width / 2,
        a.y + a.height / 2 - b.y - b.height / 2,
      );
      gaps.push(between / ((a.width + b.width) / 2));
    }
    motions.forEach((motion) => motion.play());
    return gaps;
  }, pass);

async function expectVisible(
  page: Page,
  { modes = ["light", "dark"], progressSteps = 4 } = {},
) {
  for (const [name, matches] of loaders(page)) {
    for (const mode of modes) {
      const loader = mode === "light" ? matches.first() : matches.last();
      await test.step(`${name} in ${mode}`, async () => {
        // Progress droplets leave the track at each end; a Spinner's never leave its box.
        const steps = name.startsWith("Progress") ? progressSteps : 1;
        const seen: number[] = [];
        for (let step = 0; step < steps; step++) {
          expect(await holdAt(loader, step / steps)).toBeGreaterThan(0);
          seen.push(await strongPixels(loader));
        }
        await release(loader);
        expect(Math.min(...seen), "at its emptiest").toBeGreaterThan(0.04);
        expect(seen.filter((share) => share > 0.08).length).toBeGreaterThanOrEqual(steps * 0.75);
      });
    }
  }
}

async function expectMergingAndSplitting(page: Page) {
  for (const [name, matches] of loaders(page)) {
    await test.step(name, async () => {
      const gaps = await dropletGaps(matches.first());
      expect(Math.min(...gaps)).toBeLessThan(0.5);
      expect(Math.max(...gaps)).toBeGreaterThan(1);
    });
  }
}

test.beforeEach(async ({ page }) => {
  test.slow();
  await page.goto("/");
});

for (const mode of ["light", "dark"])
  test(`loaders are visible all the way through in ${mode}`, async ({ page }) => {
    await expectVisible(page, { modes: [mode], progressSteps: 8 });
  });

test("loaders are two droplets that merge and split", async ({ page }) => {
  await expectMergingAndSplitting(page);
});

test.describe("without the merge filter", () => {
  test.beforeEach(({ page }) =>
    page.evaluate(() =>
      document.querySelectorAll("filter").forEach((filter) => filter.remove()),
    ),
  );

  test("loaders are visible", async ({ page }) => {
    await expectVisible(page);
  });

  test("loaders are plain moving circles", async ({ page }) => {
    await expectMergingAndSplitting(page);
  });
});

test("loaders stay visible but still under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expectVisible(page);
  for (const [name, matches] of loaders(page)) {
    await test.step(name, async () => {
      const gaps = await dropletGaps(matches.first());
      expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThan(0.01);
    });
  }
});

test("a Spinner takes up its size", async ({ page }) => {
  for (const [size, px] of Object.entries(spinnerSizes)) {
    const spinner = page.getByRole("status", { name: `Loading ${size}` });
    await expect(spinner.first()).toHaveCSS("width", `${px}px`);
    await expect(spinner.first()).toHaveCSS("height", `${px}px`);
  }
});

test("Progress with a value is one solid fill up to that value", async ({
  page,
}) => {
  const tones = { primary: 25, success: 50, warning: 75, destructive: 100 };
  for (const [tone, value] of Object.entries(tones)) {
    await test.step(tone, async () => {
      const bar = page.getByRole("progressbar", { name: `Tone: ${tone}` });
      const { filled, colour, token } = await bar.first().evaluate((root, name) => {
        const fill = root.firstElementChild!;
        const probe = document.createElement("i");
        probe.style.color = `var(--${name})`;
        root.append(probe);
        const token = getComputedStyle(probe).color;
        probe.remove();
        const track = root.getBoundingClientRect();
        return {
          filled: (fill.getBoundingClientRect().right - track.left) / track.width,
          colour: getComputedStyle(fill).backgroundColor,
          token,
        };
      }, tone);
      expect(filled).toBeCloseTo(value / 100, 2);
      expect(colour).toBe(token);
    });
  }
});
