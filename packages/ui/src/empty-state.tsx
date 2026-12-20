import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";
import { EmptyTrayIcon } from "./layout-icons";

const emptyStateVariants = cva("flex text-foreground", {
  variants: {
    size: {
      full: "flex-col items-center gap-4 rounded-lg border border-dashed border-input px-6 py-12 text-center",
      compact: "flex-row items-start gap-3 rounded-md border border-dashed border-input px-4 py-3 text-left",
    },
  },
  defaultVariants: { size: "full" },
});

export type EmptyStateProps = Omit<ComponentProps<"div">, "title"> &
  VariantProps<typeof emptyStateVariants> & {
    title: ReactNode;
    description?: ReactNode;
    icon?: ReactNode;
    action?: ReactNode;
    headingLevel?: 2 | 3 | 4;
  };

export function EmptyState({
  size,
  title,
  description,
  icon,
  action,
  headingLevel = 3,
  className,
  ...props
}: EmptyStateProps) {
  const Heading = `h${headingLevel}` as const;
  const compact = size === "compact";
  return (
    <div data-slot="empty-state" data-size={size ?? "full"} className={cn(emptyStateVariants({ size }), className)} {...props}>
      <div
        data-slot="empty-state-icon"
        aria-hidden="true"
        className={cn(
          "flex shrink-0 items-center justify-center border border-border bg-muted text-muted-foreground shadow-[inset_0_1px_2px_color-mix(in_oklab,var(--foreground)_12%,transparent)] [&>svg]:size-[55%]",
          compact ? "size-9 rounded-md" : "size-14 rounded-lg",
        )}
      >
        {icon ?? <EmptyTrayIcon />}
      </div>
      <div className={cn("grid min-w-0 gap-1", compact ? "flex-1" : "max-w-sm justify-items-center")}>
        <Heading className={cn("font-semibold text-balance", compact ? "text-sm leading-5" : "text-base leading-6")}>{title}</Heading>
        {description && <p className="text-sm leading-5 text-muted-foreground text-pretty">{description}</p>}
        {action && <div className={cn("flex flex-wrap items-center gap-2", compact ? "mt-1.5" : "mt-3 justify-center")}>{action}</div>}
      </div>
    </div>
  );
}
