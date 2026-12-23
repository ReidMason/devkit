import { useLayoutEffect, useRef } from "react";
import { cn } from "./cn";

export function useSlidingIndicator<T extends HTMLElement>(activeSelector: string) {
  const ref = useRef<T>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    let measured: HTMLElement | null = null;
    let frame = 0;
    // One frame can still coalesce with the paint, so wait for two before enabling the transition.
    const enableTransition = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => root.setAttribute("data-ready", ""));
      });
    };
    const update = () => {
      const active = root.querySelector<HTMLElement>(activeSelector);
      const position = {
        "--indicator-x": active?.offsetLeft,
        "--indicator-w": active?.offsetWidth,
        "--indicator-y": active?.offsetTop,
        "--indicator-h": active?.offsetHeight,
      };
      const changes = Object.entries(position)
        .map(([name, value]) => [name, value === undefined ? "" : `${value}px`] as const)
        .filter(([name, value]) => root.style.getPropertyValue(name) !== value);
      if (changes.length > 0 && active === measured) {
        root.removeAttribute("data-ready");
        enableTransition();
      }
      for (const [name, value] of changes) root.style.setProperty(name, value);
      measured = active;
    };
    update();
    enableTransition();
    const mutations = new MutationObserver(update);
    mutations.observe(root, { attributes: true, subtree: true, childList: true, attributeFilter: ["data-state", "aria-checked", "aria-current"] });
    const sizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(update);
    if (sizes) {
      sizes.observe(root);
      for (const child of root.children) sizes.observe(child);
    }
    return () => {
      cancelAnimationFrame(frame);
      mutations.disconnect();
      sizes?.disconnect();
    };
  }, [activeSelector]);

  return ref;
}

const verticalEdges = {
  item: "top-(--indicator-y) bottom-[calc(100%-var(--indicator-y)-var(--indicator-h))]",
  underline: "bottom-0 h-[3px]",
} as const;

const edges =
  "absolute left-(--indicator-x) right-[calc(100%-var(--indicator-x)-var(--indicator-w))] rounded-full bg-primary group-data-[ready]/slider:motion-safe:transition-[left,right,top,bottom] group-data-[ready]/slider:motion-safe:ease-flow";

const startEdgeLeads =
  "group-data-[ready]/slider:motion-safe:duration-[var(--transition-duration-stretch-lead),var(--transition-duration-stretch-trail)]";
const endEdgeLeads =
  "group-data-[ready]/slider:motion-safe:duration-[var(--transition-duration-stretch-trail),var(--transition-duration-stretch-lead)]";

export function SlidingIndicator({ shape = "item" }: { shape?: keyof typeof verticalEdges }) {
  return (
    <span aria-hidden data-slot="sliding-indicator" className="pointer-events-none absolute inset-0">
      <span className={cn(edges, verticalEdges[shape], startEdgeLeads)} />
      <span className={cn(edges, verticalEdges[shape], endEdgeLeads)} />
    </span>
  );
}
