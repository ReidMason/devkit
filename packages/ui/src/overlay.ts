import { cn } from "./cn";
import { focusRing } from "./focus-ring";

export const overlaySurface = "z-50 rounded-lg bg-popover text-popover-foreground shadow-overlay";

// Radix waits for an animation, not a transition, before it unmounts, so closing also runs the empty overlay-close animation.
const overlayTiming = cn(
  "motion-safe:duration-overlay-in motion-safe:ease-flow",
  "motion-safe:data-[state=closed]:animate-[overlay-close_var(--transition-duration-overlay-out)] motion-safe:data-[state=closed]:duration-overlay-out motion-safe:data-[state=closed]:ease-in",
);

export const overlayMotion = cn(
  overlayTiming,
  "motion-safe:transition-[opacity,scale,translate]",
  "motion-safe:starting:opacity-0 motion-safe:starting:[scale:0.97] motion-safe:starting:[translate:0_6px]",
  "motion-safe:data-[state=closed]:opacity-0 motion-safe:data-[state=closed]:[scale:0.97] motion-safe:data-[state=closed]:[translate:0_6px]",
);

/** Slides in from the edge given by `--slide-from`. */
export const overlaySlide = cn(
  overlayTiming,
  "motion-safe:transition-[translate] motion-safe:starting:[translate:var(--slide-from)] motion-safe:data-[state=closed]:[translate:var(--slide-from)]",
);

export const overlayScrim = cn(
  "fixed inset-0 z-50 bg-[color-mix(in_oklab,black_55%,transparent)]",
  overlayTiming,
  "motion-safe:transition-opacity motion-safe:starting:opacity-0 motion-safe:data-[state=closed]:opacity-0",
);

export const overlayCloseButton = cn(
  "absolute inline-flex size-10 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-accent-foreground active:bg-accent-foreground/15 motion-safe:transition-colors motion-safe:duration-press motion-safe:ease-flow",
  focusRing,
);

export const menuItem =
  "relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none select-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-60";
