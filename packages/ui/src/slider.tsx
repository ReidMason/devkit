import * as RadixSlider from "@radix-ui/react-slider";
import { useState, type ComponentProps } from "react";
import { cn } from "./cn";
import { focusRing } from "./focus-ring";

const rangeColor = {
  primary: "bg-primary",
  secondary: "bg-muted-foreground",
  tertiary: "bg-tertiary",
  destructive: "bg-destructive",
} as const;

const thumbSize = "1.25rem";

export type SliderProps = Omit<
  ComponentProps<typeof RadixSlider.Root>,
  "color" | "children" | "asChild" | "orientation" | "inverted" | "minStepsBetweenThumbs"
> & {
  color?: keyof typeof rangeColor;
  showValue?: boolean;
  formatValue?: (value: number) => string;
  ticks?: boolean | number[];
  thumbLabels?: string[];
};

function tickValues(ticks: SliderProps["ticks"], min: number, max: number, step: number) {
  if (Array.isArray(ticks)) return ticks.filter((v) => v >= min && v <= max);
  if (!ticks) return [];
  const values: number[] = [];
  for (let v = min; v <= max; v += step) values.push(v);
  return values;
}

export function Slider({
  color = "primary",
  showValue = false,
  formatValue = String,
  ticks = false,
  thumbLabels,
  value,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...props
}: SliderProps) {
  const [internal, setInternal] = useState(defaultValue ?? [min]);
  const current = value ?? internal;
  const labels = thumbLabels ?? (current.length > 1 ? ["Minimum", "Maximum"] : [ariaLabel]);
  const span = max - min;

  return (
    <RadixSlider.Root
      {...props}
      min={min}
      max={max}
      step={step}
      value={value}
      defaultValue={defaultValue ?? [min]}
      onValueChange={(next) => {
        setInternal(next);
        onValueChange?.(next);
      }}
      className={cn(
        "group relative flex h-11 w-full touch-none select-none items-center data-[disabled]:cursor-not-allowed data-[disabled]:opacity-60",
        className,
      )}
    >
      <RadixSlider.Track className="relative h-2 w-full grow overflow-hidden rounded-full bg-input shadow-[inset_0_1px_3px_color-mix(in_oklab,var(--foreground)_35%,transparent)]">
        <RadixSlider.Range className={cn("absolute h-full", rangeColor[color])} />
      </RadixSlider.Track>
      {tickValues(ticks, min, max, step).map((tick) => {
        const fraction = span > 0 ? (tick - min) / span : 0;
        return (
          <span
            key={tick}
            data-testid="slider-tick"
            aria-hidden
            className="pointer-events-none absolute top-1/2 mt-3 size-1 -translate-x-1/2 rounded-full bg-muted-foreground"
            style={{ left: `calc(${fraction * 100}% + ${0.5 - fraction} * ${thumbSize})` }}
          />
        );
      })}
      {current.map((thumbValue, index) => (
        <RadixSlider.Thumb
          key={index}
          aria-label={labels[index]}
          aria-labelledby={labels[index] ? undefined : ariaLabelledBy}
          className={cn(
            "group/thumb relative block size-5 cursor-grab rounded-full bg-thumb shadow-[0_1px_3px_color-mix(in_oklab,var(--foreground)_40%,transparent)] ring-1 ring-input active:cursor-grabbing motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.25,1,0.5,1)] motion-safe:active:not-data-[disabled]:scale-110 data-[disabled]:cursor-not-allowed",
            focusRing,
          )}
        >
          {showValue && (
            <span
              aria-hidden
              data-testid="slider-bubble"
              className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-popover px-2 py-0.5 text-xs font-medium tabular-nums text-popover-foreground opacity-0 shadow-[0_1px_3px_color-mix(in_oklab,var(--foreground)_25%,transparent)] group-hover/thumb:opacity-100 group-focus/thumb:opacity-100 group-data-[disabled]/thumb:hidden motion-safe:transition-opacity motion-safe:duration-200"
            >
              {formatValue(thumbValue)}
            </span>
          )}
        </RadixSlider.Thumb>
      ))}
    </RadixSlider.Root>
  );
}
