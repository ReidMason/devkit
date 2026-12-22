import * as TabsPrimitive from "@radix-ui/react-tabs";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";
import { focusRing } from "./focus-ring";
import { useSlidingIndicator } from "./sliding-indicator";

export type TabsProps = ComponentProps<typeof TabsPrimitive.Root>;

export function Tabs({ className, ...props }: TabsProps) {
  return <TabsPrimitive.Root {...props} className={cn("flex flex-col gap-4", className)} />;
}

export type TabsListProps = ComponentProps<typeof TabsPrimitive.List>;

export function TabsList({ className, children, ref, ...props }: TabsListProps) {
  const listRef = useSlidingIndicator<HTMLDivElement>('[role="tab"][data-state="active"]');
  return (
    <div className={cn("overflow-x-auto overscroll-x-contain border-b border-border [scrollbar-width:thin]", className)}>
      <TabsPrimitive.List
        {...props}
        ref={(node) => {
          listRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        className="group/slider relative flex w-max min-w-full"
      >
        {children}
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-0 h-0.5 w-(--indicator-w) translate-x-(--indicator-x) rounded-full bg-primary group-data-[ready]/slider:motion-safe:transition-[translate,width] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.25,1,0.5,1)]"
        />
      </TabsPrimitive.List>
    </div>
  );
}

export type TabsTriggerProps = ComponentProps<typeof TabsPrimitive.Trigger> & {
  count?: ReactNode;
};

export function TabsTrigger({ className, children, count, ...props }: TabsTriggerProps) {
  return (
    <TabsPrimitive.Trigger
      {...props}
      className={cn(
        "group inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 px-4 text-sm font-medium whitespace-nowrap text-muted-foreground select-none hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60 data-[state=active]:text-foreground motion-safe:transition-colors motion-safe:duration-200",
        focusRing,
        "focus-visible:ring-inset focus-visible:ring-offset-0",
        className,
      )}
    >
      {children}
      {count !== undefined && (
        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-secondary px-1.5 text-xs font-medium text-secondary-foreground tabular-nums motion-safe:transition-colors motion-safe:duration-200 group-data-[state=active]:bg-accent group-data-[state=active]:text-accent-foreground">
          {count}
        </span>
      )}
    </TabsPrimitive.Trigger>
  );
}

export type TabsContentProps = ComponentProps<typeof TabsPrimitive.Content>;

export function TabsContent({ className, ...props }: TabsContentProps) {
  return <TabsPrimitive.Content {...props} className={cn("rounded-md", focusRing, className)} />;
}
