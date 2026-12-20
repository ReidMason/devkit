import * as AccordionPrimitive from "@radix-ui/react-accordion";
import type { ComponentProps } from "react";
import { cn } from "./cn";
import { DisclosureContent, DisclosureTrigger, type DisclosureContentProps, type DisclosureTriggerProps } from "./disclosure";

export type AccordionProps = ComponentProps<typeof AccordionPrimitive.Root>;

export function Accordion({ className, ...props }: AccordionProps) {
  return <AccordionPrimitive.Root {...props} className={cn("border-y border-border", className)} />;
}

export type AccordionItemProps = ComponentProps<typeof AccordionPrimitive.Item>;

export function AccordionItem({ className, ...props }: AccordionItemProps) {
  return <AccordionPrimitive.Item {...props} className={cn("border-b border-border last:border-b-0", className)} />;
}

export type AccordionTriggerProps = DisclosureTriggerProps;

export function AccordionTrigger(props: AccordionTriggerProps) {
  return (
    <AccordionPrimitive.Header asChild>
      <h3 className="flex">
        <DisclosureTrigger {...props} />
      </h3>
    </AccordionPrimitive.Header>
  );
}

export type AccordionContentProps = DisclosureContentProps;

export const AccordionContent = DisclosureContent;
