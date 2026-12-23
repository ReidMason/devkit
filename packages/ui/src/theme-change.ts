import { flushSync } from "react-dom";
import { prefersReducedMotion } from "./reduced-motion";

let latest: ViewTransition | undefined;

const canAnimate = () =>
  typeof document.startViewTransition === "function" && !prefersReducedMotion();

const isOver = (element: Element, { clientX, clientY }: MouseEvent) => {
  const { left, right, top, bottom } = element.getBoundingClientRect();
  return clientX >= left && clientX <= right && clientY >= top && clientY <= bottom;
};

/**
 * Runs `update`, which switches light and dark, and opens the result as a circle from `control`.
 * `update` may run a frame later, so flip the current mode instead of setting one worked out beforehand.
 */
export function changeThemeFrom(control: HTMLElement | null, update: () => void): void {
  if (!control || !canAnimate()) return update();

  const root = document.documentElement;
  const { x, y, width, height } = control.getBoundingClientRect();
  root.style.setProperty("--theme-change-x", `${x + width / 2}px`);
  root.style.setProperty("--theme-change-y", `${y + height / 2}px`);
  root.dataset.themeChange = "";

  const transition = document.startViewTransition(() => flushSync(update));
  latest = transition;
  const labels = control instanceof HTMLButtonElement || control instanceof HTMLInputElement ? control.labels : null;
  const listening = new AbortController();
  // Chromium and WebKit send clicks to the root element while the circle is opening
  document.addEventListener(
    "click",
    (event) => {
      if (latest !== transition || event.target !== root) return;
      if ([control, ...(labels ?? [])].some((target) => isOver(target, event))) control.click();
    },
    { signal: listening.signal },
  );
  const cleanUp = () => {
    listening.abort();
    if (latest !== transition) return;
    latest = undefined;
    delete root.dataset.themeChange;
    root.style.removeProperty("--theme-change-x");
    root.style.removeProperty("--theme-change-y");
  };
  // a newer change skips this one, which rejects `ready`
  transition.ready.catch(() => {});
  transition.finished.then(cleanUp, cleanUp);
}
