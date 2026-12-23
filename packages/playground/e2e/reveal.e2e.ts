import { expect, test, type Locator, type Page } from "@playwright/test";
import { slowMotion } from "./motion";

const { slowDown, hold, countRunning, finish } = slowMotion("reveal", "reveal-fade");

const top = (locator: Locator) =>
  locator.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);

function between(value: number, a: number, b: number) {
  expect(value).toBeGreaterThan(Math.min(a, b) + 1);
  expect(value).toBeLessThan(Math.max(a, b) - 1);
}

test.describe("a field error", () => {
  const setup = async (page: Page) => {
    await page.goto("/#/settings");
    await slowDown(page);
    const name = page.getByRole("textbox", { name: "Workspace name" });
    await name.fill("");
    return {
      name,
      error: page.getByText("Enter a workspace name"),
      neighbour: page.getByText("Description", { exact: true }),
      save: page.getByRole("button", { name: "Save changes" }),
    };
  };

  test("opens and closes while its neighbours slide", async ({ page }) => {
    const { name, error, neighbour, save } = await setup(page);
    const closed = await top(neighbour);

    await save.click();
    await hold(page, 0);
    expect(await top(neighbour)).toBeCloseTo(closed, 0);
    await expect(name).toHaveAccessibleDescription(
      "Shown in the sidebar Enter a workspace name",
    );
    await hold(page, 0.1);
    const opening = await top(neighbour);
    await finish(page);
    const open = await top(neighbour);
    between(opening, closed, open);

    await name.fill("Acme");
    await hold(page, 0);
    expect(await top(neighbour)).toBeCloseTo(open, 0);
    await expect(error).toBeVisible();
    await expect(name).toHaveAccessibleDescription("Shown in the sidebar");
    await expect(page.locator("form")).not.toMatchAriaSnapshot(
      `- paragraph: Enter a workspace name`,
    );
    await hold(page, 0.1);
    between(await top(neighbour), closed, open);
    await finish(page);
    await expect(error).toHaveCount(0);
    expect(await top(neighbour)).toBeCloseTo(closed, 0);
  });

  test("turns around from where it is when interrupted", async ({ page }) => {
    const { name, error, neighbour, save } = await setup(page);
    await save.click();
    await hold(page, 0.1);
    const opening = await top(neighbour);
    await name.fill("Acme");
    await hold(page, 0);
    expect(await top(neighbour)).toBeCloseTo(opening, 0);
    await hold(page, 0.1);
    const closing = await top(neighbour);
    expect(closing).toBeLessThan(opening);
    await name.fill("");
    await hold(page, 0);
    expect(await top(neighbour)).toBeCloseTo(closing, 0);
    await finish(page);
    await expect(error).toBeVisible();
    expect(await top(neighbour)).toBeGreaterThan(opening);
    await expect(name).toHaveAccessibleDescription(
      "Shown in the sidebar Enter a workspace name",
    );
  });
});

test.describe("filtered list rows", () => {
  const setup = async (page: Page) => {
    await page.goto("/#/list");
    await slowDown(page);
    const list = page.getByRole("list", { name: "Services" });
    return {
      list,
      rows: list.getByRole("listitem"),
      down: page.getByRole("button", { name: "Down", exact: true }),
      leaving: page.getByText("search-index"),
      staying: page.getByText("notifier"),
    };
  };
  const height = (list: Locator) =>
    list.evaluate((el) => el.getBoundingClientRect().height);

  test("leave and arrive while the others slide", async ({ page }) => {
    const { list, rows, down, leaving, staying } = await setup(page);
    await expect(rows).toHaveCount(4);
    const full = await height(list);
    const before = await top(staying);

    await down.click();
    await hold(page, 0);
    expect(await height(list)).toBeCloseTo(full, 0);
    expect(await top(staying)).toBeCloseTo(before, 0);
    await expect(rows).toHaveCount(1);
    await expect(leaving).toBeVisible();
    await hold(page, 0.1);
    const leavingHeight = await height(list);
    const sliding = await top(staying);
    await finish(page);
    await expect(leaving).toHaveCount(0);
    const filtered = await height(list);
    between(leavingHeight, filtered, full);
    between(sliding, await top(staying), before);

    await down.click();
    await hold(page, 0);
    await expect(rows).toHaveCount(4);
    expect(await height(list)).toBeCloseTo(filtered, 0);
    await hold(page, 0.1);
    between(await height(list), filtered, full);
    await finish(page);
    expect(await height(list)).toBeCloseTo(full, 0);
    expect(await top(staying)).toBeCloseTo(before, 0);
  });

  test("turn around from where they are when interrupted", async ({ page }) => {
    const { list, rows, down, leaving } = await setup(page);
    const full = await height(list);
    await down.click();
    await hold(page, 0.1);
    const leavingHeight = await height(list);
    await down.click();
    await hold(page, 0);
    expect(await height(list)).toBeCloseTo(leavingHeight, 0);
    await expect(rows).toHaveCount(4);
    await finish(page);
    expect(await height(list)).toBeCloseTo(full, 0);
    await expect(leaving).toBeVisible();
  });

  test("trade places with the empty state", async ({ page }) => {
    const { list, rows } = await setup(page);
    const search = page.getByRole("searchbox", { name: "Search services" });
    const empty = page.getByRole("heading", { name: "No services match" });
    const end = page.locator("[data-slot=list-root]");
    const full = await height(end);

    await search.fill("zzz");
    await hold(page, 0);
    expect(await height(end)).toBeCloseTo(full, 0);
    await expect(list).toHaveCount(0);
    await expect(empty).toBeVisible();
    await finish(page);
    await expect(page.locator("[data-slot=list-item]")).toHaveCount(0);

    await search.fill("");
    await hold(page, 0.1);
    await expect(rows).toHaveCount(4);
    await expect(empty).toHaveCount(0);
    await finish(page);
    await expect(page.getByText("No services match")).toHaveCount(0);
    expect(await height(end)).toBeCloseTo(full, 0);
  });
});

for (const { kind, trigger, content } of [
  { kind: "a Collapsible", trigger: "Advanced", content: /Deploys time out/ },
  { kind: "an Accordion", trigger: "Keyboard shortcuts", content: /Open command menu/ },
])
  test(`${kind} opens, turns around and closes smoothly`, async ({ page }) => {
    await page.goto("/#/settings");
    await slowDown(page);
    const button = page.getByRole("button", { name: trigger });
    const panel = page.getByRole("region", { name: trigger });
    const neighbour = page.getByText("Delete workspace");
    const closed = await top(neighbour);

    await button.click();
    await hold(page, 0);
    expect(await top(neighbour)).toBeCloseTo(closed, 0);
    await expect(panel).toHaveText(content);
    await hold(page, 0.1);
    const opening = await top(neighbour);
    expect(opening).toBeGreaterThan(closed + 1);

    await button.click();
    await hold(page, 0);
    expect(await top(neighbour)).toBeCloseTo(opening, 0);
    await expect(panel).toHaveCount(0);
    await expect(page.getByText(content)).toBeVisible();

    await button.click();
    await finish(page);
    const open = await top(neighbour);
    between(opening, closed, open);

    await button.click();
    await hold(page, 0.1);
    between(await top(neighbour), closed, open);
    await finish(page);
    await expect(page.getByText(content)).toHaveCount(0);
    expect(await top(neighbour)).toBeCloseTo(closed, 0);
    await expect(button).toBeFocused();
  });

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("errors, rows and collapsible content change at once", async ({
    page,
  }) => {
    await page.goto("/#/settings");
    await slowDown(page);
    const name = page.getByRole("textbox", { name: "Workspace name" });
    const error = page.getByText("Enter a workspace name");
    await name.fill("");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(error).toBeVisible();
    expect(await countRunning(page)).toBe(0);
    await name.fill("Acme");
    await expect(error).toHaveCount(0);

    const advanced = page.getByRole("button", { name: "Advanced" });
    await advanced.click();
    await expect(page.getByRole("region", { name: "Advanced" })).toBeVisible();
    expect(await countRunning(page)).toBe(0);
    await advanced.click();
    await expect(page.getByText(/Deploys time out/)).toHaveCount(0);

    await page.goto("/#/list");
    const down = page.getByRole("button", { name: "Down", exact: true });
    await down.click();
    await expect(page.getByText("billing")).toHaveCount(0);
    await down.click();
    await expect(page.getByText("billing")).toBeVisible();
    expect(await countRunning(page)).toBe(0);
  });
});
