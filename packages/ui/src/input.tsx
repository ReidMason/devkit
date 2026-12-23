import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";
import { controlSize, controlSurface } from "./control";
import { useFieldControl } from "./field";

const adornedShell = cn(
  controlSurface,
  "flex items-center gap-2 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background has-disabled:cursor-not-allowed has-disabled:opacity-60 data-[invalid]:border-destructive motion-safe:transition-colors motion-safe:duration-reveal-fade motion-safe:ease-flow",
);

const bareField = "min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed read-only:text-muted-foreground";

const adornment = "flex shrink-0 items-center text-muted-foreground [&_svg]:size-4";

export type InputProps = Omit<ComponentProps<"input">, "size"> & {
  size?: keyof typeof controlSize;
  invalid?: boolean;
  leading?: ReactNode;
  trailing?: ReactNode;
};

export function Input({ size = "md", invalid, leading, trailing, className, ...props }: InputProps) {
  const control = useFieldControl({ ...props, invalid });
  const { invalid: isInvalid, ...controlProps } = control;
  const adorned = leading != null || trailing != null;

  if (!adorned) {
    return (
      <input
        {...props}
        {...controlProps}
        className={cn(controlSurface, controlSize[size], "w-full read-only:bg-muted motion-safe:transition-colors motion-safe:duration-reveal-fade motion-safe:ease-flow", className)}
      />
    );
  }

  return (
    <div
      data-invalid={isInvalid || undefined}
      className={cn(adornedShell, controlSize[size], "has-[input:read-only]:bg-muted", className)}
    >
      {leading != null && <span className={cn(adornment, "-ml-0.5")}>{leading}</span>}
      <input {...props} {...controlProps} className={bareField} />
      {trailing != null && <span className={cn(adornment, "-mr-0.5")}>{trailing}</span>}
    </div>
  );
}
