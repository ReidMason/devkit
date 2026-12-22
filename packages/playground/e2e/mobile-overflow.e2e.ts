import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 320, height: 720 } });

test("no Demo site page overflows sideways at mobile width", async ({
  page,
}) => {
  await page.goto("/#/dashboard");
  const navigation = page.getByRole("navigation", { name: "Main" });
  await expect(navigation.getByRole("link").first()).toBeVisible();
  const titles = await navigation.getByRole("link").allInnerTexts();
  expect(titles.length).toBeGreaterThan(1);

  for (const title of titles) {
    await test.step(title, async () => {
      await navigation.getByRole("link", { name: title, exact: true }).click();
      await expect(
        page.getByRole("heading", { level: 1, name: title, exact: true }),
      ).toBeVisible();
      await page.evaluate(() => document.fonts.ready);

      const overflow = await page
        .locator("html")
        .evaluate((root) => root.scrollWidth - root.clientWidth);
      expect.soft(overflow, `${title} overflow in px`).toBe(0);
    });
  }
});
