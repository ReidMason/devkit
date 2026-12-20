import * as AccordionPrimitive from "@radix-ui/react-accordion";
import type { ComponentProps } from "react";
import { cn } from "./cn";
import { DisclosureContent, DisclosureTrigger } from "./disclosure";

const OPEN = "open";

export type CollapsibleProps = Omit<ComponentProps<"div">, "defaultValue"> & {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
};

export function Collapsible({ open, defaultOpen, onOpenChange, disabled, className, ...props }: CollapsibleProps) {
  return (
    <AccordionPrimitive.Root
      type="single"
      collapsible
      disabled={disabled}
      value={open === undefined ? undefined : open ? OPEN : ""}
      defaultValue={defaultOpen ? OPEN : ""}
      onValueChange={(value) => onOpenChange?.(value === OPEN)}
      asChild
    >
      <div {...props} className={cn("border-y border-border", className)}>
        <AccordionPrimitive.Item value={OPEN} className="contents">
          {props.children}
        </AccordionPrimitive.Item>
      </div>
    </AccordionPrimitive.Root>
  );
}

export const CollapsibleTrigger = DisclosureTrigger;
export const CollapsibleContent = DisclosureContent;
export type CollapsibleTriggerProps = ComponentProps<typeof DisclosureTrigger>;
export type CollapsibleContentProps = ComponentProps<typeof DisclosureContent>;
