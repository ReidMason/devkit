import { cn } from "./cn";
import { focusRing } from "./focus-ring";

export const controlSurface = cn(
  "rounded-md border border-input bg-background text-sm text-foreground shadow-[inset_0_1px_2px_color-mix(in_oklab,var(--foreground)_12%,transparent)] placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive",
  focusRing,
);

export const controlSize = {
  sm: "h-8 px-3",
  md: "h-10 px-3",
  lg: "h-12 px-4 text-base",
} as const;
