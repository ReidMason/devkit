import type { Locator, Page } from "@playwright/test";

export type Box = { left: number; right: number; top: number; bottom: number };

const indicator = "[data-slot=sliding-indicator]";

export async function boxWithin(item: Locator, group: Locator): Promise<Box> {
  const target = await item.elementHandle();
  return group.evaluate((root, element) => {
    const origin = root.getBoundingClientRect();
    const box = element!.getBoundingClientRect();
    return {
      left: box.left - origin.left,
      right: box.right - origin.left,
      top: box.top - origin.top,
      bottom: box.bottom - origin.top,
    };
  }, target);
}

export function selectionBox(group: Locator): Promise<Box> {
  return group.evaluate((root, selector) => {
    const origin = root.getBoundingClientRect();
    const boxes = [...root.querySelector(selector)!.children].map((copy) =>
      copy.getBoundingClientRect(),
    );
    return {
      left: Math.min(...boxes.map((box) => box.left)) - origin.left,
      right: Math.max(...boxes.map((box) => box.right)) - origin.left,
      top: Math.min(...boxes.map((box) => box.top)) - origin.top,
      bottom: Math.max(...boxes.map((box) => box.bottom)) - origin.top,
    };
  }, indicator);
}

export function selectionOpacity(group: Locator): Promise<number> {
  return group.evaluate(
    (root, selector) => Number(getComputedStyle(root.querySelector(selector)!).opacity),
    indicator,
  );
}

export function isMoving(group: Locator): Promise<boolean> {
  return group.evaluate(
    (root, selector) =>
      root.querySelector(selector)!.getAnimations({ subtree: true }).length > 0,
    indicator,
  );
}

export async function holdNextMove(group: Locator, milliseconds: number) {
  await group.evaluate(
    (root, { selector, time }) => {
      const shape = root.querySelector(selector)!;
      const observer = new MutationObserver(() => {
        const moves = shape.getAnimations({ subtree: true });
        if (moves.length === 0) return;
        observer.disconnect();
        for (const move of moves) {
          move.pause();
          move.currentTime = time;
        }
        shape.setAttribute("data-held", "");
      });
      observer.observe(root, { attributeFilter: ["style"] });
      shape.addEventListener(
        "test:release",
        () => {
          shape.removeAttribute("data-held");
          for (const move of shape.getAnimations({ subtree: true })) move.play();
        },
        { once: true },
      );
    },
    { selector: indicator, time: milliseconds },
  );
  return {
    held: () => group.locator(`${indicator}[data-held]`).waitFor({ state: "attached" }),
    release: () => group.locator(indicator).dispatchEvent("test:release"),
  };
}

export async function countMoves(page: Page) {
  await page.addInitScript((selector) => {
    const counter = Object.assign(window, { selectionMoves: 0 });
    document.addEventListener("transitionrun", (event) => {
      if ((event.target as Element).closest(selector)) counter.selectionMoves++;
    });
  }, indicator);
  return () =>
    page.evaluate(
      () => (window as unknown as { selectionMoves: number }).selectionMoves,
    );
}
