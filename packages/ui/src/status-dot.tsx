import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "./cn";
import { Droplets } from "./droplets";

export const statusDotVariants = cva("relative inline-flex shrink-0", {
  variants: {
    variant: {
      neutral: "text-muted-foreground",
      primary: "text-primary",
      success: "text-success",
      warning: "text-warning",
      info: "text-info",
      destructive: "text-destructive",
    },
    size: { sm: "size-2", md: "size-2.5" },
  },
  defaultVariants: { variant: "neutral", size: "md" },
});

const whole = { drop: <circle cx="5" cy="5" r="5" />, bud: null };
const budding = { drop: <circle cx="4.4" cy="5.6" r="4.4" />, bud: <circle cx="9.2" cy="0.8" r="2.4" /> };
const split = { drop: <circle cx="4.1" cy="5.9" r="4.1" />, bud: <circle cx="10" cy="0" r="2.2" /> };

const shapes = {
  neutral: whole,
  primary: whole,
  success: whole,
  info: whole,
  warning: budding,
  destructive: split,
};

export type StatusDotProps = Omit<ComponentProps<"span">, "children"> &
  VariantProps<typeof statusDotVariants> & { pulse?: boolean };

export function StatusDot({ variant, size, pulse = false, className, "aria-label": label, ...props }: StatusDotProps) {
  const labelled = label !== undefined;
  const shape = shapes[variant ?? "neutral"];
  const { drop, bud } = shape;
  return (
    <span
      {...(labelled ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
      className={cn(statusDotVariants({ variant, size }), className)}
      {...props}
    >
      {pulse && (
        <span data-pulse className="absolute inset-0 opacity-60 motion-safe:animate-ping motion-reduce:hidden">
          <svg aria-hidden viewBox="0 0 10 10" fill="currentColor" className="block size-full">
            {drop}
          </svg>
        </span>
      )}
      {shape === budding ? (
        <Droplets viewBox="0 0 10 10" blur={0.5} className="relative">
          {drop}
          {bud}
        </Droplets>
      ) : (
        <svg aria-hidden viewBox="0 0 10 10" fill="currentColor" className="relative block size-full overflow-visible">
          {drop}
          {bud}
        </svg>
      )}
    </span>
  );
}
