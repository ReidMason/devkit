import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";
import { Droplets } from "./droplets";
import { EmptyTrayIcon } from "./layout-icons";

const emptyStateVariants = cva("flex rounded-xl bg-well text-foreground", {
  variants: {
    size: {
      full: "flex-col items-center gap-4 px-6 py-12 text-center",
      compact: "flex-row items-start gap-3 p-4 text-left",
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
          "relative isolate flex shrink-0 items-center justify-center",
          compact ? "h-10 w-13 [&>svg]:size-4" : "h-22 w-30 [&>svg]:size-7",
        )}
      >
        <span className="absolute inset-0 -z-10 text-tint">
          <Droplets viewBox="0 0 120 88" blur={5}>
            <circle cx="60" cy="45" r="32" />
            <circle cx="94" cy="23" r="13" />
            <circle cx="24" cy="66" r="10" />
          </Droplets>
        </span>
        {icon ?? <EmptyTrayIcon />}
      </div>
      <div className={cn("grid min-w-0 gap-1", compact ? "flex-1" : "max-w-sm justify-items-center")}>
        <Heading className={cn("font-medium text-balance", compact ? "text-sm leading-5" : "text-base leading-6")}>{title}</Heading>
        {description && <p className="text-sm leading-5 text-muted-foreground text-pretty">{description}</p>}
        {action && <div className={cn("flex flex-wrap items-center gap-2", compact ? "mt-1.5" : "mt-3 justify-center")}>{action}</div>}
      </div>
    </div>
  );
}
