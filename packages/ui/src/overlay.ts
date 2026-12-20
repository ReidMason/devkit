export const overlaySurface =
  "z-50 rounded-lg border border-border bg-popover text-popover-foreground shadow-[0_10px_30px_-8px_color-mix(in_oklab,var(--foreground)_30%,transparent)]";

export const overlayMotion =
  "motion-safe:data-[state=open]:animate-[overlay-in_150ms_ease-out] motion-safe:data-[state=closed]:animate-[overlay-out_100ms_ease-in]";

export const menuItem =
  "relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none select-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-60";
