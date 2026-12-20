import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "./cn";
import { focusRing } from "./focus-ring";

export const buttonVariants = cva(
  cn(
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-60",
    focusRing,
  ),
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/80",
        secondary: "border border-secondary-foreground/50 bg-secondary text-secondary-foreground hover:bg-secondary/80 active:bg-secondary/70",
        tertiary: "bg-tertiary text-tertiary-foreground hover:bg-tertiary/90 active:bg-tertiary/80",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90 active:bg-destructive/80",
        outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground active:bg-accent-foreground/15",
        ghost: "hover:bg-accent hover:text-accent-foreground active:bg-accent-foreground/15",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-8 px-3",
        md: "h-10 px-4 py-2",
        lg: "h-12 px-6 text-base",
        icon: "size-10",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type ButtonBaseProps = ComponentProps<"button"> & VariantProps<typeof buttonVariants>;

export type ButtonProps = ButtonBaseProps &
  ({ asChild?: false; loading?: boolean } | { asChild: true; loading?: never });

export function Button({ variant, size, className, asChild = false, loading = false, children, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  const defaultType = asChild ? undefined : "button";
  return (
    <Comp
      type={defaultType}
      className={cn(buttonVariants({ variant, size }), loading && "relative disabled:opacity-100", className)}
      {...props}
      {...(loading && { disabled: true, "aria-busy": true })}
    >
      {loading ? (
        <>
          <span className="opacity-0">{children}</span>
          <span
            aria-hidden
            data-spinner
            className="absolute size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-[spin_2s_linear_infinite]"
          />
        </>
      ) : (
        children
      )}
    </Comp>
  );
}
