import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "./cn";
import { focusRing } from "./focus-ring";
import { titleType } from "./typography";

const stateChange = "motion-safe:transition-[background-color,box-shadow] motion-safe:duration-reveal-fade motion-safe:ease-flow";

export const cardVariants = cva(
  "flex flex-col gap-(--card-pad) rounded-3xl py-(--card-pad) text-card-foreground shadow-lift",
  {
    variants: {
      variant: {
        default: "bg-card",
        muted: "bg-muted",
        interactive: cn(
          "cursor-pointer bg-card inset-ring-0 inset-ring-primary hover:bg-accent active:bg-[color-mix(in_oklab,var(--accent-foreground)_5%,var(--accent))]",
          stateChange,
          focusRing,
        ),
        danger: "gap-0 divide-y divide-destructive/40 bg-[color-mix(in_oklab,var(--destructive)_10%,var(--card))] py-0",
        selected: cn(
          "bg-[color-mix(in_oklab,var(--primary)_5%,var(--card))] inset-ring-2 inset-ring-primary",
          stateChange,
          focusRing,
        ),
      },
      size: {
        sm: "[--card-pad:1rem]",
        md: "[--card-pad:1.5rem]",
      },
    },
    defaultVariants: { variant: "default", size: "md" },
  },
);

export type CardProps = ComponentProps<"div"> & VariantProps<typeof cardVariants> & { asChild?: boolean };

export function Card({ variant, size, className, asChild = false, ...props }: CardProps) {
  const Comp = asChild ? Slot : "div";
  return (
    <Comp
      data-slot="card"
      data-variant={variant ?? "default"}
      className={cn(cardVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export type CardHeaderProps = ComponentProps<"div"> & { divided?: boolean };

export function CardHeader({ divided = false, className, ...props }: CardHeaderProps) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-0.5 px-(--card-pad)",
        divided && "border-b border-border pb-(--card-pad)",
        className,
      )}
      {...props}
    />
  );
}

export type CardTitleProps = ComponentProps<"h3"> & { asChild?: boolean };

export function CardTitle({ asChild = false, className, ...props }: CardTitleProps) {
  const Comp = asChild ? Slot : "h3";
  return (
    <Comp
      data-slot="card-title"
      className={cn(titleType, "col-start-1 text-balance", className)}
      {...props}
    />
  );
}

export function CardDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="card-description"
      className={cn("col-start-1 text-sm leading-5 text-muted-foreground", className)}
      {...props}
    />
  );
}

export function CardAction({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn("col-start-2 row-span-2 row-start-1 flex items-center gap-2 self-start justify-self-end", className)}
      {...props}
    />
  );
}

export function CardContent({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn("px-(--card-pad) text-sm", className)} {...props} />;
}

export type CardFooterProps = ComponentProps<"div"> & { divided?: boolean };

export function CardFooter({ divided = false, className, ...props }: CardFooterProps) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex items-center gap-2 px-(--card-pad)",
        divided && "border-t border-border pt-(--card-pad)",
        className,
      )}
      {...props}
    />
  );
}

export function CardRow({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-row"
      className={cn("flex items-center justify-between gap-3 p-(--card-pad) text-sm", className)}
      {...props}
    />
  );
}
