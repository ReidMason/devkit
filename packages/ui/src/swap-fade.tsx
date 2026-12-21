import type { ComponentProps } from "react";
import { cn } from "./cn";

export type SwapFadeProps = ComponentProps<"div"> & { swapKey: string | number };

/** Wraps selection-driven content; it fades and rises 4px whenever `swapKey` changes. */
export function SwapFade({ swapKey, className, ...props }: SwapFadeProps) {
  return (
    <div
      key={swapKey}
      className={cn("motion-safe:animate-[swap-in_350ms_cubic-bezier(0.22,1,0.36,1)_both]", className)}
      {...props}
    />
  );
}
