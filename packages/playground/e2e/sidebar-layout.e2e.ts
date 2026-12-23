import { expect, test } from "@playwright/test";

test("the Sidebar floats 12px from the window edge from 768px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 768, height: 600 });
  await page.goto("/#/dashboard");
  const sidebar = page.getByRole("complementary");
  await expect(sidebar).toHaveCSS("border-radius", "28px");
  await page.getByRole("main").evaluate((main) => {
    main.style.minHeight = "200vh";
  });
  await page.mouse.move(600, 300);
  await page.mouse.wheel(0, 400);

  await expect
    .poll(() =>
      sidebar.evaluate((element) => {
        const { left, top, bottom } = element.getBoundingClientRect();
        return { left, top, bottom: window.innerHeight - bottom };
      }),
    )
    .toEqual({ left: 12, top: 12, bottom: 12 });
});

test("the Sidebar is a full-width top bar below 768px", async ({ page }) => {
  await page.setViewportSize({ width: 767, height: 600 });
  await page.goto("/#/dashboard");
  const bar = (await page.getByRole("complementary").boundingBox())!;
  const main = (await page.getByRole("main").boundingBox())!;

  expect(bar.x).toBe(0);
  expect(bar.width).toBe(767);
  expect(bar.height).toBeLessThan(80);
  expect(main.y).toBeGreaterThanOrEqual(bar.y + bar.height);
});
