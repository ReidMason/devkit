import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";
import { focusRing } from "./focus-ring";
import { StatusDot } from "./status-dot";

type Variant = "neutral" | "primary" | "tertiary" | "success" | "warning" | "info" | "destructive";

const solid: Record<Variant, string> = {
  neutral: "border-transparent bg-muted-foreground text-background",
  primary: "border-transparent bg-primary text-primary-foreground",
  tertiary: "border-transparent bg-tertiary text-tertiary-foreground",
  success: "border-transparent bg-success text-success-foreground",
  warning: "border-transparent bg-warning text-warning-foreground",
  info: "border-transparent bg-info text-info-foreground",
  destructive: "border-transparent bg-destructive text-destructive-foreground",
};

const subtle: Record<Variant, string> = {
  neutral: "border-border bg-muted text-foreground",
  primary: "border-primary/30 bg-primary/12 text-[color-mix(in_oklab,var(--primary)_55%,var(--foreground))]",
  tertiary: "border-tertiary/30 bg-tertiary/12 text-[color-mix(in_oklab,var(--tertiary)_55%,var(--foreground))]",
  success: "border-success/35 bg-success/14 text-[color-mix(in_oklab,var(--success)_45%,var(--foreground))]",
  warning: "border-warning/45 bg-warning/18 text-[color-mix(in_oklab,var(--warning)_35%,var(--foreground))]",
  info: "border-info/30 bg-info/12 text-[color-mix(in_oklab,var(--info)_55%,var(--foreground))]",
  destructive: "border-destructive/30 bg-destructive/12 text-[color-mix(in_oklab,var(--destructive)_55%,var(--foreground))]",
};

export const badgeVariants = cva(
  "inline-flex shrink-0 items-center rounded-md border font-medium whitespace-nowrap select-none",
  {
    variants: {
      variant: { neutral: "", primary: "", tertiary: "", success: "", warning: "", info: "", destructive: "" },
      appearance: { solid: "", subtle: "" },
      size: { sm: "h-5 gap-1 px-1.5 text-xs", md: "h-6 gap-1.5 px-2 text-sm" },
    },
    compoundVariants: (Object.keys(solid) as Variant[]).flatMap((variant) => [
      { variant, appearance: "solid" as const, className: solid[variant] },
      { variant, appearance: "subtle" as const, className: subtle[variant] },
    ]),
    defaultVariants: { variant: "neutral", appearance: "subtle", size: "md" },
  },
);

export type BadgeProps = ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    dot?: boolean;
    /** @deprecated Use `dot` for status. Will be removed in the next major. */
    icon?: ReactNode;
    onRemove?: () => void;
    removeLabel?: string;
  };

export function Badge({
  variant,
  appearance,
  size,
  dot = false,
  icon,
  onRemove,
  removeLabel = "Remove",
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, appearance, size }), onRemove && (size === "sm" ? "pr-0.5" : "pr-1"), className)} {...props}>
      {dot && <StatusDot size="sm" className="bg-current" pulse={variant === "destructive"} />}
      {icon && (
        <span aria-hidden className="inline-flex shrink-0 [&>svg]:size-3.5">
          {icon}
        </span>
      )}
      {children}
      {onRemove && (
        <button
          type="button"
          aria-label={`${removeLabel} ${typeof children === "string" ? children : ""}`.trim()}
          onClick={onRemove}
          className={cn(
            "relative inline-flex size-4 shrink-0 items-center justify-center rounded-sm transition-colors before:absolute before:-inset-2 before:content-[''] hover:bg-current/20 active:bg-current/30",
            focusRing,
          )}
        >
          <svg aria-hidden viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M4 4l8 8M12 4l-8 8" />
          </svg>
        </button>
      )}
    </span>
  );
}
