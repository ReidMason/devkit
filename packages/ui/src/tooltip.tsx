import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";

export const TooltipProvider = TooltipPrimitive.Provider;

export type TooltipProps = Omit<ComponentProps<typeof TooltipPrimitive.Content>, "content"> & {
  content: ReactNode;
  container?: HTMLElement | null;
  delay?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

/**
 * Short, non-interactive label for a trigger; opens on hover and keyboard focus. Needs a `TooltipProvider` ancestor.
 * A disabled button never fires focus or pointer events: wrap it in a focusable `<span tabIndex={0}>` and use that as the child.
 */
export function Tooltip({
  content,
  delay,
  container,
  open,
  defaultOpen,
  onOpenChange,
  children,
  className,
  side = "top",
  sideOffset = 6,
  collisionPadding = 8,
  ...props
}: TooltipProps) {
  return (
    <TooltipPrimitive.Root delayDuration={delay} open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal container={container}>
        <TooltipPrimitive.Content
          side={side}
          sideOffset={sideOffset}
          collisionPadding={collisionPadding}
          {...props}
          className={cn(
            "z-50 max-w-64 origin-(--radix-tooltip-content-transform-origin) rounded-md bg-foreground px-2.5 py-1.5 text-xs leading-snug text-balance text-background",
            "motion-safe:data-[state=delayed-open]:animate-[overlay-in_150ms_ease-out] motion-safe:data-[state=instant-open]:animate-[overlay-in_150ms_ease-out] motion-safe:data-[state=closed]:animate-[overlay-out_100ms_ease-in]",
            className,
          )}
        >
          {content}
          <TooltipPrimitive.Arrow className="fill-foreground" width={10} height={5} />
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}
