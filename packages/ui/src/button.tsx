import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "./cn";
import { focusRing } from "./focus-ring";
import { Spinner } from "./spinner";

export const buttonVariants = cva(
  cn(
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-full text-sm font-medium whitespace-nowrap motion-safe:transition-[color,background-color,border-color,scale] motion-safe:duration-press motion-safe:ease-flow motion-safe:active:not-[[aria-haspopup]]:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60",
    focusRing,
  ),
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/80",
        secondary: "border border-secondary-foreground/50 bg-secondary text-secondary-foreground hover:bg-secondary/80 active:bg-secondary/70",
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
          <Spinner className="absolute" />
        </>
      ) : (
        children
      )}
    </Comp>
  );
}
