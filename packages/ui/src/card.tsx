import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "./cn";
import { focusRing } from "./focus-ring";

export const cardVariants = cva(
  "flex flex-col gap-(--card-pad) rounded-lg border py-(--card-pad) text-foreground",
  {
    variants: {
      variant: {
        default: "border-border bg-background",
        muted: "border-border bg-muted",
        interactive: cn(
          "cursor-pointer border-border bg-background hover:border-input hover:bg-accent/60 active:bg-accent motion-safe:transition-colors motion-safe:duration-200",
          focusRing,
        ),
        danger: "gap-0 divide-y divide-destructive/40 border-destructive bg-background py-0",
        selected: "border-primary bg-primary/5 ring-1 ring-primary",
      },
      size: {
        sm: "[--card-pad:0.75rem]",
        md: "[--card-pad:1rem]",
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
      className={cn("col-start-1 text-base leading-6 font-semibold text-balance", className)}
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
      className={cn("flex items-center justify-between gap-3 px-(--card-pad) py-(--card-pad) text-sm", className)}
      {...props}
    />
  );
}
