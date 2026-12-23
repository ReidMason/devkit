import type { ComponentProps } from "react";
import { cn } from "./cn";

export type SwapFadeProps = ComponentProps<"div"> & { swapKey: string | number };

/** Wraps selection-driven content; it fades and rises 4px whenever `swapKey` changes. */
export function SwapFade({ swapKey, className, ...props }: SwapFadeProps) {
  return (
    <div
      key={swapKey}
      className={cn("motion-safe:animate-[swap-in_var(--transition-duration-reveal)_var(--ease-flow)_both]", className)}
      {...props}
    />
  );
}
