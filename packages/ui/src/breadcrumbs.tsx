import { Slot } from "@radix-ui/react-slot";
import { Children, useRef, useState, type ComponentProps } from "react";
import { cn } from "./cn";
import { focusRing } from "./focus-ring";
import { ChevronIcon, EllipsisIcon } from "./layout-icons";

export type BreadcrumbsProps = ComponentProps<"nav"> & {
  maxItems?: number;
  expandLabel?: string;
};

export function Breadcrumbs({
  maxItems = 4,
  expandLabel = "Show hidden breadcrumbs",
  className,
  children,
  ...props
}: BreadcrumbsProps) {
  const [expanded, setExpanded] = useState(false);
  const listRef = useRef<HTMLOListElement>(null);
  const items = Children.toArray(children);
  const limit = Math.max(maxItems, 2);
  const collapsed = !expanded && items.length > limit;
  const tail = limit - 1;
  const hiddenCount = items.length - 1 - tail;

  const expand = () => {
    setExpanded(true);
    requestAnimationFrame(() => listRef.current?.querySelectorAll<HTMLElement>("a, button")[1]?.focus());
  };

  const entries = collapsed
    ? [
        { key: "first", node: items[0] },
        { key: "ellipsis", node: null },
        ...items.slice(items.length - tail).map((node, i) => ({ key: `tail-${i}`, node })),
      ]
    : items.map((node, i) => ({ key: `item-${i}`, node }));

  return (
    <nav aria-label="Breadcrumb" data-slot="breadcrumbs" className={className} {...props}>
      <ol ref={listRef} className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-muted-foreground">
        {entries.map((entry, i) => (
          <li key={entry.key} className="inline-flex min-w-0 items-center gap-1.5">
            {i > 0 && <ChevronIcon className="size-3.5 shrink-0 text-muted-foreground/70 rtl:rotate-180" />}
            {entry.node ?? (
              <button
                type="button"
                aria-label={`${expandLabel} (${hiddenCount})`}
                onClick={expand}
                className={cn(
                  "inline-flex h-6 min-w-8 items-center justify-center rounded-sm px-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground active:bg-accent-foreground/15 motion-safe:transition-colors motion-safe:duration-press motion-safe:ease-flow",
                  focusRing,
                )}
              >
                <EllipsisIcon className="size-4" />
              </button>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export type BreadcrumbLinkProps = ComponentProps<"a"> & { asChild?: boolean };

export function BreadcrumbLink({ asChild = false, className, ...props }: BreadcrumbLinkProps) {
  const Comp = asChild ? Slot : "a";
  return (
    <Comp
      data-slot="breadcrumb-link"
      className={cn(
        "-mx-1 inline-block max-w-48 truncate rounded-sm px-1 py-0.5 underline-offset-4 hover:text-foreground hover:underline motion-safe:transition-colors motion-safe:duration-press motion-safe:ease-flow",
        focusRing,
        className,
      )}
      {...props}
    />
  );
}

export function BreadcrumbPage({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-page"
      aria-current="page"
      className={cn("inline-block max-w-56 truncate font-medium text-foreground", className)}
      {...props}
    />
  );
}
