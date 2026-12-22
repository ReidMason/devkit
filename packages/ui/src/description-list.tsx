import type { ComponentProps } from "react";
import { cn } from "./cn";

export type DescriptionListProps = ComponentProps<"dl"> & {
  /** Term/detail pairs per row. */
  columns?: number;
};

function columnCount(columns: number) {
  return Number.isFinite(columns) ? Math.max(1, Math.floor(columns)) : 1;
}

export function DescriptionList({ columns = 1, className, style, ...props }: DescriptionListProps) {
  return (
    <dl
      data-slot="description-list"
      className={cn("grid items-baseline gap-x-3 gap-y-1.5 text-sm", className)}
      style={{ gridTemplateColumns: Array.from({ length: columnCount(columns) }, () => "auto 1fr").join(" "), ...style }}
      {...props}
    />
  );
}

export function DescriptionTerm({ className, ...props }: ComponentProps<"dt">) {
  return <dt data-slot="description-term" className={cn("text-muted-foreground", className)} {...props} />;
}

export function DescriptionDetail({ className, ...props }: ComponentProps<"dd">) {
  return <dd data-slot="description-detail" className={cn("min-w-0 text-foreground", className)} {...props} />;
}
