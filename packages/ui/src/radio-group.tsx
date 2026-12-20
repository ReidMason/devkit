import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { type ComponentProps, type ReactNode, useId } from "react";
import { cn } from "./cn";
import { focusRing } from "./focus-ring";

export type RadioGroupProps = Omit<ComponentProps<typeof RadioGroupPrimitive.Root>, "asChild">;

export function RadioGroup({ className, ...props }: RadioGroupProps) {
  return <RadioGroupPrimitive.Root {...props} className={cn("grid gap-3", className)} />;
}

export type RadioItemProps = Omit<ComponentProps<typeof RadioGroupPrimitive.Item>, "children" | "asChild"> & {
  label?: ReactNode;
  description?: ReactNode;
  variant?: "default" | "card";
};

const radio = cn(
  "group relative grid size-5 shrink-0 cursor-pointer place-items-center rounded-full border border-input bg-background shadow-[inset_0_1px_2px_color-mix(in_oklab,var(--foreground)_12%,transparent)] disabled:cursor-not-allowed aria-invalid:border-destructive",
  "data-[state=checked]:border-primary aria-invalid:data-[state=checked]:border-destructive",
  "motion-safe:transition-colors motion-safe:duration-200",
  focusRing,
);

const dot =
  "size-2.5 scale-0 rounded-full bg-primary group-aria-invalid:bg-destructive group-data-[state=checked]:scale-100 motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out";

const card = cn(
  "rounded-lg border border-input bg-background p-4 shadow-[inset_0_1px_2px_color-mix(in_oklab,var(--foreground)_12%,transparent)] cursor-pointer",
  "has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-[color-mix(in_oklab,var(--primary)_8%,var(--background))] has-[[data-state=checked]]:shadow-[inset_0.25rem_0_0_var(--primary)]",
  "has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:has-[[data-state=checked]]:shadow-[inset_0.25rem_0_0_var(--destructive)]",
  "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background",
  "has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60 hover:not-has-[:disabled]:not-has-[[data-state=checked]]:bg-muted",
  "motion-safe:transition-colors motion-safe:duration-200",
);

export function RadioItem({ label, description, variant = "default", id, className, ...props }: RadioItemProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const labelId = `${controlId}-label`;
  const descriptionId = `${controlId}-description`;
  const isCard = variant === "card";

  const control = (
    <RadioGroupPrimitive.Item
      aria-labelledby={label ? labelId : undefined}
      aria-describedby={description ? descriptionId : undefined}
      {...props}
      id={controlId}
      className={cn(radio, !label && className)}
    >
      <span className={dot} />
    </RadioGroupPrimitive.Item>
  );

  if (!label) return control;

  const text = (
    <div className="grid gap-0.5">
      <span id={labelId} className="text-sm leading-5 font-medium">{label}</span>
      {description ? (
        <span id={descriptionId} className="text-sm text-muted-foreground">
          {description}
        </span>
      ) : null}
    </div>
  );

  return (
    <label
      htmlFor={controlId}
      className={cn("flex items-start gap-3 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60", !isCard && "cursor-pointer", isCard && card, className)}
    >
      <span className="flex h-5 items-center">{control}</span>
      {text}
    </label>
  );
}
