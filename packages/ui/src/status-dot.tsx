import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "./cn";

export const statusDotVariants = cva("relative inline-flex shrink-0 rounded-full", {
  variants: {
    variant: {
      neutral: "bg-muted-foreground",
      primary: "bg-primary",
      tertiary: "bg-tertiary",
      success: "bg-success",
      warning: "bg-warning",
      info: "bg-info",
      destructive: "bg-destructive",
    },
    size: { sm: "size-2", md: "size-2.5" },
  },
  defaultVariants: { variant: "neutral", size: "md" },
});

export type StatusDotProps = Omit<ComponentProps<"span">, "children"> &
  VariantProps<typeof statusDotVariants> & { pulse?: boolean };

export function StatusDot({ variant, size, pulse = false, className, "aria-label": label, ...props }: StatusDotProps) {
  const labelled = label !== undefined;
  return (
    <span
      {...(labelled ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
      className={cn(statusDotVariants({ variant, size }), className)}
      {...props}
    >
      {pulse && <span data-pulse className="absolute inset-0 rounded-full bg-inherit opacity-60 motion-safe:animate-ping" />}
    </span>
  );
}
