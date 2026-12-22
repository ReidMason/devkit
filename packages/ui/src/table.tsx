import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";
import { focusRing } from "./focus-ring";

const tableVariants = cva("group/table w-full caption-bottom border-separate border-spacing-0 text-sm text-foreground", {
  variants: {
    density: {
      compact: "[--cell-py:0.375rem] [--cell-px:0.75rem]",
      comfortable: "[--cell-py:0.75rem] [--cell-px:1rem]",
    },
  },
  defaultVariants: { density: "comfortable" },
});

export type TableProps = ComponentProps<"table"> &
  VariantProps<typeof tableVariants> & {
    stickyHeader?: boolean;
    containerClassName?: string;
  };

export function Table({ density, stickyHeader = false, className, containerClassName, ...props }: TableProps) {
  const label = props["aria-label"];
  return (
    <div
      data-slot="table-container"
      role={label ? "region" : undefined}
      aria-label={label}
      tabIndex={0}
      className={cn(
        "relative w-full overflow-auto rounded-3xl bg-card",
        focusRing,
        containerClassName,
      )}
    >
      <table
        data-slot="table"
        data-sticky-header={stickyHeader || undefined}
        className={cn(tableVariants({ density }), className)}
        {...props}
      />
    </div>
  );
}

export function TableHeader({ className, ...props }: ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("[&_th]:border-b [&_th]:border-border [&_th]:bg-muted", className)}
      {...props}
    />
  );
}

export function TableBody({ className, ...props }: ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&>tr:last-child>td]:border-b-0", className)}
      {...props}
    />
  );
}

export function TableFooter({ className, ...props }: ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn("font-medium [&_td]:border-t [&_td]:border-border [&_td]:bg-muted", className)}
      {...props}
    />
  );
}

export type TableRowProps = ComponentProps<"tr"> & { selected?: boolean };

export function TableRow({ selected = false, className, ...props }: TableRowProps) {
  return (
    <tr
      data-slot="table-row"
      data-state={selected ? "selected" : undefined}
      className={cn(
        "group/row motion-safe:transition-colors motion-safe:duration-reveal-fade motion-safe:ease-flow",
        "hover:bg-accent/50 data-[state=selected]:bg-primary/10 data-[state=selected]:hover:bg-primary/15",
        "data-[state=selected]:[&>:first-child]:shadow-[inset_2px_0_0_var(--primary)]",
        className,
      )}
      {...props}
    />
  );
}

type NumericProps = { numeric?: boolean };

export type TableHeadProps = ComponentProps<"th"> & NumericProps;

const headBase =
  "h-10 whitespace-nowrap px-(--cell-px) text-left align-middle text-xs font-semibold tracking-wide text-muted-foreground uppercase";

export function TableHead({ numeric = false, className, scope = "col", ...props }: TableHeadProps) {
  return (
    <th
      data-slot="table-head"
      scope={scope}
      className={cn(
        headBase,
        "group-data-[sticky-header]/table:sticky group-data-[sticky-header]/table:top-0 group-data-[sticky-header]/table:z-10",
        numeric && "text-right tabular-nums",
        className,
      )}
      {...props}
    />
  );
}

export type SortDirection = "ascending" | "descending";

export type SortableHeadProps = Omit<ComponentProps<"th">, "onClick"> &
  NumericProps & {
    sort?: SortDirection;
    onSort: () => void;
    children: ReactNode;
  };

function SortIcon({ sort }: { sort?: SortDirection }) {
  const dim = "opacity-35";
  return (
    <svg viewBox="0 0 12 12" width="12" height="12" fill="none" aria-hidden className="shrink-0" data-sort={sort ?? "none"}>
      <path
        d="M3 4.5 6 1.5l3 3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn(sort === "descending" && dim)}
        opacity={sort ? undefined : 0.45}
      />
      <path
        d="M3 7.5 6 10.5l3-3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn(sort === "ascending" && dim)}
        opacity={sort ? undefined : 0.45}
      />
    </svg>
  );
}

export function SortableHead({ sort, onSort, numeric = false, className, children, ...props }: SortableHeadProps) {
  return (
    <th
      data-slot="table-head"
      scope="col"
      aria-sort={sort ?? "none"}
      className={cn(
        "h-10 px-1 text-left align-middle group-data-[sticky-header]/table:sticky group-data-[sticky-header]/table:top-0 group-data-[sticky-header]/table:z-10",
        numeric && "text-right",
        className,
      )}
      {...props}
    >
      <button
        type="button"
        onClick={onSort}
        className={cn(
          "-my-1 inline-flex min-h-8 items-center gap-1.5 rounded-full px-2 py-1 text-xs font-semibold tracking-wide whitespace-nowrap uppercase",
          "text-muted-foreground hover:bg-accent hover:text-foreground motion-safe:transition-colors motion-safe:duration-reveal-fade motion-safe:ease-flow",
          sort && "text-foreground",
          numeric && "flex-row-reverse",
          focusRing,
        )}
      >
        {children}
        <SortIcon sort={sort} />
      </button>
    </th>
  );
}

export type TableCellProps = ComponentProps<"td"> & NumericProps;

export function TableCell({ numeric = false, className, ...props }: TableCellProps) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "border-b border-border px-(--cell-px) py-(--cell-py) align-middle",
        numeric && "text-right tabular-nums",
        className,
      )}
      {...props}
    />
  );
}

export function TableCaption({ className, ...props }: ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("border-t border-border bg-card px-4 py-2 text-left text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

export type TableEmptyProps = Omit<ComponentProps<"td">, "colSpan"> & { colSpan: number };

export function TableEmpty({ colSpan, className, children, ...props }: TableEmptyProps) {
  return (
    <tr data-slot="table-empty">
      <td
        colSpan={colSpan}
        className={cn("px-4 py-10 text-center text-sm text-muted-foreground", className)}
        {...props}
      >
        {children}
      </td>
    </tr>
  );
}
