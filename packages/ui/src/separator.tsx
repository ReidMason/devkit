import * as SeparatorPrimitive from "@radix-ui/react-separator";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";

export type SeparatorProps = ComponentProps<typeof SeparatorPrimitive.Root> & {
  label?: ReactNode;
};

export function Separator({ orientation = "horizontal", decorative = true, label, className, ...props }: SeparatorProps) {
  if (label && orientation === "horizontal") {
    return (
      <div
        role={decorative ? undefined : "separator"}
        aria-orientation={decorative ? undefined : "horizontal"}
        className={cn("flex w-full items-center gap-3 text-sm text-muted-foreground", className)}
        {...props}
      >
        <span aria-hidden className="h-px flex-1 bg-border" />
        <span className="shrink-0">{label}</span>
        <span aria-hidden className="h-px flex-1 bg-border" />
      </div>
    );
  }
  return (
    <SeparatorPrimitive.Root
      orientation={orientation}
      decorative={decorative}
      className={cn("shrink-0 bg-border", orientation === "horizontal" ? "h-px w-full" : "h-full min-h-4 w-px self-stretch", className)}
      {...props}
    />
  );
}
