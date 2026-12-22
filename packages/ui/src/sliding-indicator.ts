import { useLayoutEffect, useRef } from "react";

export function useSlidingIndicator<T extends HTMLElement>(activeSelector: string) {
  const ref = useRef<T>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const update = () => {
      const active = root.querySelector<HTMLElement>(activeSelector);
      if (!active) {
        root.style.removeProperty("--indicator-x");
        root.style.removeProperty("--indicator-w");
        root.style.removeProperty("--indicator-y");
        root.style.removeProperty("--indicator-h");
        return;
      }
      root.style.setProperty("--indicator-x", `${active.offsetLeft}px`);
      root.style.setProperty("--indicator-w", `${active.offsetWidth}px`);
      root.style.setProperty("--indicator-y", `${active.offsetTop}px`);
      root.style.setProperty("--indicator-h", `${active.offsetHeight}px`);
    };
    update();
    let secondFrame = 0;
    // One frame can still coalesce with the first paint, so wait for two before enabling the transition.
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => root.setAttribute("data-ready", ""));
    });
    const mutations = new MutationObserver(update);
    mutations.observe(root, { attributes: true, subtree: true, childList: true, attributeFilter: ["data-state", "aria-checked", "aria-current"] });
    const sizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(update);
    if (sizes) {
      sizes.observe(root);
      for (const child of root.children) sizes.observe(child);
    }
    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
      mutations.disconnect();
      sizes?.disconnect();
    };
  }, [activeSelector]);

  return ref;
}
