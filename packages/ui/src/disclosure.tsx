import * as AccordionPrimitive from "@radix-ui/react-accordion";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";
import { Reveal, type RevealProps } from "./reveal";

function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d="m5.5 7.75 4.5 4.5 4.5-4.5" />
    </svg>
  );
}

export type DisclosureTriggerProps = ComponentProps<typeof AccordionPrimitive.Trigger> & {
  icon?: ReactNode;
  summary?: ReactNode;
};

export function DisclosureTrigger({ className, children, icon, summary, asChild, ...props }: DisclosureTriggerProps) {
  if (asChild) {
    return (
      <AccordionPrimitive.Trigger {...props} asChild className={className}>
        {children}
      </AccordionPrimitive.Trigger>
    );
  }
  return (
    <AccordionPrimitive.Trigger
      {...props}
      className={cn(
        "group flex min-h-11 w-full cursor-pointer items-center gap-3 py-3 text-left text-sm font-medium text-foreground select-none disabled:cursor-not-allowed disabled:opacity-60",
        "relative outline-none focus-visible:before:absolute focus-visible:before:-inset-x-2 focus-visible:before:inset-y-0 focus-visible:before:rounded-md focus-visible:before:ring-2 focus-visible:before:ring-ring focus-visible:before:ring-inset",
        className,
      )}
    >
      {icon && (
        <span aria-hidden className="inline-flex size-5 shrink-0 items-center justify-center text-muted-foreground [&>svg]:size-5">
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {summary && (
        <span className="max-w-[45%] shrink-0 truncate text-sm font-normal text-muted-foreground tabular-nums">{summary}</span>
      )}
      <ChevronIcon className="size-5 shrink-0 text-muted-foreground group-hover:text-foreground group-disabled:group-hover:text-muted-foreground motion-safe:transition-[rotate,color] motion-safe:duration-reveal motion-safe:ease-flow group-data-[state=open]:rotate-180" />
    </AccordionPrimitive.Trigger>
  );
}

export type DisclosureContentProps = ComponentProps<typeof AccordionPrimitive.Content>;

function DisclosurePanel({ "data-state": state, ...props }: Omit<RevealProps, "show"> & { "data-state"?: string }) {
  return <Reveal {...props} show={state === "open"} data-state={state} />;
}

export function DisclosureContent({ className, children, forceMount, ...props }: DisclosureContentProps) {
  return (
    <AccordionPrimitive.Content {...props} forceMount asChild>
      <DisclosurePanel keepMounted={forceMount} className="flow-root">
        <div className={cn("pb-4 text-sm text-muted-foreground", className)}>{children}</div>
      </DisclosurePanel>
    </AccordionPrimitive.Content>
  );
}
