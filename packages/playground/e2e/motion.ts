import { expect, type Page } from "@playwright/test";

const slow = 60_000;

// Stretching a motion token to a minute lets a test hold its motion still instead of racing it.
export function slowMotion(...tokens: string[]) {
  const holdMotion = (page: Page, progress: number) =>
    page.evaluate(
      ({ progress, slow }) => {
        const running = document
          .getAnimations()
          .filter((motion) => motion.effect?.getComputedTiming().duration === slow);
        for (const motion of running) {
          motion.pause();
          motion.currentTime = progress * slow;
        }
        return running.length;
      },
      { progress, slow },
    );

  return {
    slowDown: (page: Page) =>
      page.locator("html").evaluate(
        (root, { tokens, slow }) => {
          for (const token of tokens) root.style.setProperty(`--transition-duration-${token}`, `${slow}ms`);
        },
        { tokens, slow },
      ),
    hold: async (page: Page, progress: number) => {
      expect(await holdMotion(page, progress)).toBeGreaterThan(0);
    },
    countRunning: (page: Page) => holdMotion(page, 0),
    finish: (page: Page) =>
      page.evaluate((slow) => {
        for (const motion of document.getAnimations())
          if (motion.effect?.getComputedTiming().duration === slow) motion.finish();
      }, slow),
  };
}
