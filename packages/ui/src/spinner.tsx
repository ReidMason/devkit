import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "./cn";
import { Droplets } from "./droplets";

export const spinnerVariants = cva("inline-block shrink-0", {
  variants: { size: { sm: "size-3", md: "size-4", lg: "size-6" } },
  defaultVariants: { size: "md" },
});

const orbit = "motion-safe:animate-[droplet-orbit_calc(var(--transition-duration-droplet-turn)/2)_ease-in-out_infinite_alternate]";

export type SpinnerProps = Omit<ComponentProps<"span">, "children"> &
  VariantProps<typeof spinnerVariants> & { label?: string };

export function Spinner({ size, label, className, ...props }: SpinnerProps) {
  const a11y = label ? { role: "status", "aria-label": label } : { "aria-hidden": true as const };
  return (
    <span data-spinner {...a11y} className={cn(spinnerVariants({ size }), className)} {...props}>
      <Droplets
        viewBox="0 0 16 16"
        blur={1.1}
        className="motion-safe:animate-[droplet-turn_var(--transition-duration-droplet-turn)_linear_infinite] motion-reduce:animate-[droplet-fade_var(--transition-duration-droplet-turn)_ease-in-out_infinite_alternate]"
      >
        <circle cx="3.7" cy="8" r="3.8" className={cn("[--orbit:3.8px]", orbit)} />
        <circle cx="12.9" cy="8" r="3.2" className={cn("[--orbit:-4.2px]", orbit)} />
      </Droplets>
    </span>
  );
}
