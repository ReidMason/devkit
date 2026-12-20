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
        return;
      }
      root.style.setProperty("--indicator-x", `${active.offsetLeft}px`);
      root.style.setProperty("--indicator-w", `${active.offsetWidth}px`);
    };
    update();
    const mutations = new MutationObserver(update);
    mutations.observe(root, { attributes: true, subtree: true, childList: true, attributeFilter: ["data-state", "aria-checked"] });
    const sizes = new ResizeObserver(update);
    sizes.observe(root);
    for (const child of root.children) sizes.observe(child);
    return () => {
      mutations.disconnect();
      sizes.disconnect();
    };
  }, [activeSelector]);

  return ref;
}
