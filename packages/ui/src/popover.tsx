import * as PopoverPrimitive from "@radix-ui/react-popover";
import type { ComponentProps } from "react";
import { cn } from "./cn";
import { focusRing } from "./focus-ring";
import { overlayMotion, overlaySurface } from "./overlay";

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;
export const PopoverAnchor = PopoverPrimitive.Anchor;

export type PopoverContentProps = ComponentProps<typeof PopoverPrimitive.Content> & {
  arrow?: boolean;
  container?: HTMLElement | null;
};

export function PopoverContent({
  className,
  children,
  arrow = false,
  container,
  side = "bottom",
  align = "center",
  sideOffset = 8,
  collisionPadding = 8,
  ...props
}: PopoverContentProps) {
  return (
    <PopoverPrimitive.Portal container={container}>
      <PopoverPrimitive.Content
        side={side}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        {...props}
        className={cn(
          overlaySurface,
          overlayMotion,
          "w-72 max-w-(--radix-popover-content-available-width) origin-(--radix-popover-content-transform-origin) p-4 text-sm outline-none",
          className,
        )}
      >
        {children}
        {arrow && (
          <PopoverPrimitive.Arrow
            width={12}
            height={6}
            className="fill-popover stroke-border [paint-order:stroke]"
          />
        )}
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  );
}

export function PopoverClose({ className, ...props }: ComponentProps<typeof PopoverPrimitive.Close>) {
  return <PopoverPrimitive.Close {...props} className={cn("rounded-sm", focusRing, className)} />;
}
