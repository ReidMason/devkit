import { useLayoutEffect, useRef } from "react";
import { cn } from "./cn";

type OnMove = (active: HTMLElement, changed: boolean) => void;

export function useSlidingIndicator<T extends HTMLElement>(activeSelector: string, onMove?: OnMove) {
  const ref = useRef<T>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    let measured: HTMLElement | null | undefined;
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
      root.toggleAttribute("data-unselected", !active);
      if (!active) {
        measured = null;
        return;
      }
      const position = {
        "--indicator-x": active.offsetLeft,
        "--indicator-w": active.offsetWidth,
        "--indicator-y": active.offsetTop,
        "--indicator-h": active.offsetHeight,
      };
      const changes = Object.entries(position)
        .map(([name, value]) => [name, `${value}px`] as const)
        .filter(([name, value]) => root.style.getPropertyValue(name) !== value);
      if (changes.length > 0 && active === measured) {
        root.removeAttribute("data-ready");
        enableTransition();
      }
      for (const [name, value] of changes) root.style.setProperty(name, value);
      const changed = measured !== undefined && active !== measured;
      measured = active;
      if (changed || changes.length > 0) onMove?.(active, changed);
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
  }, [activeSelector, onMove]);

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

const fade =
  "group-data-[ready]/slider:motion-safe:transition-opacity group-data-[ready]/slider:motion-safe:duration-reveal-fade group-data-[ready]/slider:motion-safe:ease-flow";

export function SlidingIndicator({ shape = "item" }: { shape?: keyof typeof verticalEdges }) {
  return (
    <span aria-hidden data-slot="sliding-indicator" className={cn("pointer-events-none absolute inset-0 group-data-[unselected]/slider:opacity-0", fade)}>
      <span className={cn(edges, verticalEdges[shape], startEdgeLeads)} />
      <span className={cn(edges, verticalEdges[shape], endEdgeLeads)} />
    </span>
  );
}
