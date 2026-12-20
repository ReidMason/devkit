import * as RadixProgress from "@radix-ui/react-progress";
import { cva, type VariantProps } from "class-variance-authority";
import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "./cn";

const trackVariants = cva("relative w-full overflow-hidden rounded-full border border-border bg-muted", {
  variants: { size: { sm: "h-1.5", md: "h-2.5", lg: "h-4" } },
  defaultVariants: { size: "md" },
});

const fillVariants = cva("h-full rounded-full", {
  variants: {
    tone: {
      primary: "bg-primary",
      success: "bg-success",
      warning: "bg-warning",
      destructive: "bg-destructive",
    },
  },
  defaultVariants: { tone: "primary" },
});

export type ProgressProps = Omit<ComponentProps<typeof RadixProgress.Root>, "asChild" | "getValueLabel" | "value" | "children"> &
  VariantProps<typeof trackVariants> &
  VariantProps<typeof fillVariants> & {
    value?: number | null;
    label?: ReactNode;
    showValue?: boolean;
    formatValue?: (value: number, max: number) => string;
  };

const percent = (value: number, max: number) => `${Math.round((value / max) * 100)}%`;

export function Progress({
  value = null,
  max = 100,
  size,
  tone,
  label,
  showValue = false,
  formatValue = percent,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...props
}: ProgressProps) {
  const labelId = useId();
  const determinate = value !== null;
  const clamped = determinate ? Math.min(Math.max(value, 0), max) : 0;
  const hasHeader = label !== undefined || (showValue && determinate);

  return (
    <div className={cn("flex w-full flex-col gap-1.5", className)}>
      {hasHeader && (
        <div className="flex items-baseline justify-between gap-3 text-sm">
          {label !== undefined && (
            <span id={labelId} className="font-medium text-foreground">
              {label}
            </span>
          )}
          {showValue && determinate && (
            <span aria-hidden className="ml-auto text-muted-foreground tabular-nums">
              {formatValue(clamped, max)}
            </span>
          )}
        </div>
      )}
      <RadixProgress.Root
        {...props}
        value={determinate ? clamped : null}
        max={max}
        getValueLabel={formatValue}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy ?? (label !== undefined ? labelId : undefined)}
        className={trackVariants({ size })}
      >
        {determinate ? (
          <RadixProgress.Indicator
            className={cn(fillVariants({ tone }), "w-full motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out")}
            style={{ transform: `translateX(-${100 - (clamped / max) * 100}%)` }}
          />
        ) : (
          <RadixProgress.Indicator
            data-indeterminate
            className={cn(fillVariants({ tone }), "absolute inset-y-0 left-[30%] w-2/5 motion-safe:left-0 motion-safe:animate-[progress-indeterminate_1.4s_ease-in-out_infinite]")}
          />
        )}
      </RadixProgress.Root>
    </div>
  );
}
