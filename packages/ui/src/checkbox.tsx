import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { type ComponentProps, type ReactNode, useId } from "react";
import { cn } from "./cn";
import { focusRing } from "./focus-ring";

export type CheckboxProps = Omit<ComponentProps<typeof CheckboxPrimitive.Root>, "children" | "asChild"> & {
  label?: ReactNode;
  description?: ReactNode;
};

const box = cn(
  "group relative grid size-5 shrink-0 cursor-pointer place-items-center rounded-[6px] border border-input bg-field text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive",
  "data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary aria-invalid:text-destructive-foreground aria-invalid:data-[state=checked]:border-destructive aria-invalid:data-[state=checked]:bg-destructive aria-invalid:data-[state=indeterminate]:border-destructive aria-invalid:data-[state=indeterminate]:bg-destructive",
  "motion-safe:transition-colors motion-safe:duration-reveal-fade motion-safe:ease-flow",
  focusRing,
);

const mark =
  "fill-none stroke-current stroke-[2.5] [stroke-dasharray:1] [stroke-dashoffset:1] [stroke-linecap:round] [stroke-linejoin:round] motion-safe:transition-[stroke-dashoffset] motion-safe:duration-tick motion-safe:ease-flow";

export function Checkbox({ label, description, id, className, disabled, ...props }: CheckboxProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const descriptionId = `${controlId}-description`;

  const control = (
    <CheckboxPrimitive.Root
      aria-describedby={description ? descriptionId : undefined}
      {...props}
      id={controlId}
      disabled={disabled}
      className={cn(box, !label && className)}
    >
      <svg viewBox="0 0 16 16" aria-hidden className="size-4">
        <path d="M3.5 8.5l3 3 6-7" pathLength={1} className={cn(mark, "group-data-[state=checked]:[stroke-dashoffset:0]")} />
        <path d="M4 8h8" pathLength={1} className={cn(mark, "group-data-[state=indeterminate]:[stroke-dashoffset:0]")} />
      </svg>
    </CheckboxPrimitive.Root>
  );

  if (!label) return control;

  return (
    <div className={cn("group/checkbox flex items-start gap-3", className)} data-disabled={disabled ? "" : undefined}>
      <span className="flex h-5 items-center">{control}</span>
      <div className="grid gap-0.5">
        <label htmlFor={controlId} className="cursor-pointer text-sm leading-5 font-medium group-data-[disabled]/checkbox:cursor-not-allowed group-data-[disabled]/checkbox:opacity-60">
          {label}
        </label>
        {description ? (
          <p id={descriptionId} className="text-sm text-muted-foreground group-data-[disabled]/checkbox:opacity-60">
            {description}
          </p>
        ) : null}
      </div>
    </div>
  );
}
