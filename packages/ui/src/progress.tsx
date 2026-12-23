import * as RadixProgress from "@radix-ui/react-progress";
import { cva, type VariantProps } from "class-variance-authority";
import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "./cn";
import { Droplets } from "./droplets";

const trackVariants = cva("relative w-full overflow-hidden rounded-full bg-accent", {
  variants: { size: { sm: "h-1.5", md: "h-2.5", lg: "h-4" } },
  defaultVariants: { size: "md" },
});

const dropletRadius = { sm: "0.1875rem", md: "0.3125rem", lg: "0.5rem" };

const fillVariants = cva("h-full", {
  variants: {
    tone: {
      primary: "text-primary",
      success: "text-success",
      warning: "text-warning",
      destructive: "text-destructive",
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
            className={cn(fillVariants({ tone }), "w-full rounded-full bg-current motion-safe:transition-transform motion-safe:duration-reveal motion-safe:ease-flow")}
            style={{ transform: `translateX(-${100 - (clamped / max) * 100}%)` }}
          />
        ) : (
          <RadixProgress.Indicator data-indeterminate className={fillVariants({ tone })}>
            <Droplets
              blur={1.1}
              className="motion-reduce:animate-[droplet-fade_var(--transition-duration-droplet-turn)_ease-in-out_infinite_alternate]"
            >
              <rect
                x="30%"
                width="28%"
                height="100%"
                rx={dropletRadius[size ?? "md"]}
                className="[--pass-from:-28%] motion-safe:animate-[droplet-pass_var(--transition-duration-droplet-pass)_var(--ease-droplet-lead)_infinite]"
              />
              <rect
                x="62%"
                width="12%"
                height="100%"
                rx={dropletRadius[size ?? "md"]}
                className="[--pass-from:-12%] motion-safe:animate-[droplet-pass_var(--transition-duration-droplet-pass)_var(--ease-droplet-trail)_var(--transition-delay-droplet-trail)_infinite_backwards]"
              />
            </Droplets>
          </RadixProgress.Indicator>
        )}
      </RadixProgress.Root>
    </div>
  );
}
