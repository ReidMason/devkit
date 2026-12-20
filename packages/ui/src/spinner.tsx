import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "./cn";

export const spinnerVariants = cva(
  "inline-block shrink-0 animate-spin rounded-full border-current border-t-transparent motion-reduce:animate-[spin_2s_linear_infinite]",
  {
    variants: {
      size: { sm: "size-3 border-[1.5px]", md: "size-4 border-2", lg: "size-6 border-[3px]" },
    },
    defaultVariants: { size: "md" },
  },
);

export type SpinnerProps = Omit<ComponentProps<"span">, "children"> &
  VariantProps<typeof spinnerVariants> & { label?: string };

export function Spinner({ size, label, className, ...props }: SpinnerProps) {
  const a11y = label ? { role: "status", "aria-label": label } : { "aria-hidden": true as const };
  return <span data-spinner {...a11y} className={cn(spinnerVariants({ size }), className)} {...props} />;
}
