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
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => root.setAttribute("data-ready", ""));
    });
    const mutations = new MutationObserver(update);
    mutations.observe(root, { attributes: true, subtree: true, childList: true, attributeFilter: ["data-state", "aria-checked", "aria-current"] });
    const sizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(update);
    sizes?.observe(root);
    if (sizes) for (const child of root.children) sizes.observe(child);
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
      mutations.disconnect();
      sizes?.disconnect();
    };
  }, [activeSelector]);

  return ref;
}
