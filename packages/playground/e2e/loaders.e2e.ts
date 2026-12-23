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

const dropletGaps = (loader: Locator, frames: number) =>
  loader.evaluate(async (root, count) => {
    const drops = [...root.querySelectorAll("circle, rect")];
    if (drops.length !== 2) throw new Error(`${drops.length} droplets`);
    const gaps: number[] = [];
    for (let i = 0; i < count; i++) {
      await new Promise(requestAnimationFrame);
      const [a, b] = drops.map((drop) => drop.getBoundingClientRect());
      const between = Math.hypot(
        a.x + a.width / 2 - b.x - b.width / 2,
        a.y + a.height / 2 - b.y - b.height / 2,
      );
      gaps.push(between / ((a.width + b.width) / 2));
    }
    return gaps;
  }, frames);

async function expectVisible(page: Page) {
  for (const [name, matches] of loaders(page)) {
    for (const [mode, loader] of [
      ["light", matches.first()],
      ["dark", matches.last()],
    ] as const) {
      await test.step(`${name} in ${mode}`, async () => {
        await expect
          .poll(() => strongPixels(loader), { timeout: 20_000 })
          .toBeGreaterThan(0.08);
      });
    }
  }
}

async function expectMergingAndSplitting(page: Page) {
  for (const [name, matches] of loaders(page)) {
    await test.step(name, async () => {
      const seen: number[] = [];
      await expect(async () => {
        seen.push(...(await dropletGaps(matches.first(), 30)));
        expect(Math.min(...seen)).toBeLessThan(0.5);
        expect(Math.max(...seen)).toBeGreaterThan(1);
      }).toPass({ intervals: [0] });
    });
  }
}

test.beforeEach(async ({ page }) => {
  test.slow();
  await page.goto("/");
});

test("loaders are visible", async ({ page }) => {
  await expectVisible(page);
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
      const gaps = await dropletGaps(matches.first(), 20);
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
