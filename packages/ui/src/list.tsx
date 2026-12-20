import { Children, type ComponentProps, type ReactNode } from "react";
import { cn } from "./cn";

export type ListProps = ComponentProps<"ul"> & { empty?: ReactNode };

export function List({ empty, className, children, ...props }: ListProps) {
  if (empty && Children.count(children) === 0) return <>{empty}</>;
  return (
    <ul
      data-slot="list"
      className={cn("divide-y divide-border overflow-hidden rounded-lg border border-border bg-background text-foreground", className)}
      {...props}
    >
      {children}
    </ul>
  );
}

export type ListItemProps = ComponentProps<"li"> & { selected?: boolean };

export function ListItem({ selected = false, className, ...props }: ListItemProps) {
  return (
    <li
      data-slot="list-item"
      data-selected={selected ? "true" : undefined}
      className={cn("flex items-center gap-3 px-4 py-3 text-sm", selected && "bg-primary/5 shadow-[inset_2px_0_0_var(--primary)]", className)}
      {...props}
    />
  );
}

export function ListItemLeading({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="list-item-leading" className={cn("flex shrink-0 items-center", className)} {...props} />;
}

export function ListItemBody({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="list-item-body" className={cn("grid min-w-0 flex-1 gap-0.5 [&>:not(:first-child)]:text-muted-foreground", className)} {...props} />;
}

export function ListItemTrailing({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="list-item-trailing" className={cn("flex shrink-0 items-center gap-2", className)} {...props} />;
}
