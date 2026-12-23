import * as SelectPrimitive from "@radix-ui/react-select";
import type { ComponentProps } from "react";
import { cn } from "./cn";
import { controlSize, controlSurface } from "./control";
import { menuItem, overlayMotion, overlaySurface } from "./overlay";

export const Select = SelectPrimitive.Root;
export const SelectGroup = SelectPrimitive.Group;
export const SelectValue = SelectPrimitive.Value;

function Chevron({ direction = "down" }: { direction?: "up" | "down" }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      className="size-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={direction === "down" ? "M4 6.5l4 4 4-4" : "M4 9.5l4-4 4 4"} />
    </svg>
  );
}

export type SelectTriggerProps = Omit<ComponentProps<typeof SelectPrimitive.Trigger>, "size"> & {
  size?: keyof typeof controlSize;
};

export function SelectTrigger({ size = "md", className, children, ...props }: SelectTriggerProps) {
  return (
    <SelectPrimitive.Trigger
      {...props}
      className={cn(
        controlSurface,
        "group inline-flex w-full min-w-0 cursor-pointer items-center justify-between gap-2 text-left data-[placeholder]:text-muted-foreground",
        "motion-safe:transition-colors motion-safe:duration-reveal-fade motion-safe:ease-flow hover:not-disabled:bg-muted data-[state=open]:bg-muted",
        controlSize[size],
        className,
      )}
    >
      <span className="min-w-0 flex-1 truncate">{children}</span>
      <SelectPrimitive.Icon asChild>
        <span className="text-muted-foreground motion-safe:transition-transform motion-safe:duration-reveal-fade motion-safe:ease-flow group-data-[state=open]:rotate-180">
          <Chevron />
        </span>
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

const scrollButton = "flex h-7 cursor-default items-center justify-center text-muted-foreground";

export function SelectContent({
  className,
  children,
  position = "popper",
  sideOffset = 6,
  collisionPadding = 8,
  ...props
}: ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        position={position}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        {...props}
        className={cn(
          overlaySurface,
          overlayMotion,
          "relative max-h-(--radix-select-content-available-height) min-w-32 origin-(--radix-select-content-transform-origin) overflow-hidden",
          position === "popper" && "w-(--radix-select-trigger-width)",
          className,
        )}
      >
        <SelectPrimitive.ScrollUpButton className={scrollButton}>
          <Chevron direction="up" />
        </SelectPrimitive.ScrollUpButton>
        <SelectPrimitive.Viewport className="p-1">{children}</SelectPrimitive.Viewport>
        <SelectPrimitive.ScrollDownButton className={scrollButton}>
          <Chevron />
        </SelectPrimitive.ScrollDownButton>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
}

export function SelectItem({ className, children, ...props }: ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item {...props} className={cn(menuItem, "min-h-9 pr-8 data-[state=checked]:font-medium", className)}>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="absolute right-2 inline-flex">
        <svg
          aria-hidden
          viewBox="0 0 16 16"
          className="size-4 text-primary"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3.5 8.5l3 3 6-6.5" />
        </svg>
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}

export function SelectLabel({ className, ...props }: ComponentProps<typeof SelectPrimitive.Label>) {
  return (
    <SelectPrimitive.Label
      {...props}
      className={cn("px-2 pt-2 pb-1 text-xs font-medium text-muted-foreground", className)}
    />
  );
}

export function SelectSeparator({ className, ...props }: ComponentProps<typeof SelectPrimitive.Separator>) {
  return <SelectPrimitive.Separator {...props} className={cn("-mx-1 my-1 h-px bg-border", className)} />;
}
