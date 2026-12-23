import * as Switch from "@radix-ui/react-switch";
import { type ComponentProps, type ReactNode, useId } from "react";
import { cn } from "./cn";
import { focusRing } from "./focus-ring";

const trackColor = {
  primary: "before:bg-primary",
  secondary: "before:bg-muted-foreground",
  destructive: "before:bg-destructive",
} as const;

export type ToggleProps = Omit<ComponentProps<typeof Switch.Root>, "color" | "children" | "asChild"> & {
  color?: keyof typeof trackColor;
  label?: ReactNode;
  description?: ReactNode;
};

export function Toggle({
  color = "primary",
  label,
  description,
  id,
  className,
  disabled,
  "aria-describedby": describedBy,
  ...props
}: ToggleProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const descriptionId = `${controlId}-description`;
  const hasDescription = Boolean(label && description);
  const ariaDescribedBy = [describedBy, hasDescription ? descriptionId : undefined].filter(Boolean).join(" ") || undefined;

  const control = (
    <Switch.Root
      {...props}
      aria-describedby={ariaDescribedBy}
      id={controlId}
      disabled={disabled}
      className={cn(
        "group relative inline-flex shrink-0 cursor-pointer items-center rounded-full bg-input disabled:cursor-not-allowed disabled:opacity-60",
        "before:absolute before:inset-0 before:rounded-full motion-safe:before:transition-[clip-path] motion-safe:before:duration-toggle-fill motion-safe:before:ease-flow",
        "before:[clip-path:circle(0rem_at_0.875rem_50%)] data-[state=checked]:before:[clip-path:circle(2.5rem_at_calc(100%-0.875rem)_50%)]",
        focusRing,
        trackColor[color],
        !label && className,
        "h-7 w-12 [--toggle-inset:0.125rem] [--toggle-travel:1.25rem] [--toggle-squeeze:0.25rem]",
      )}
    >
      <Switch.Thumb
        className={cn(
          "pointer-events-none absolute inset-y-(--toggle-inset) rounded-full bg-thumb dark:data-[state=checked]:bg-background shadow-[0_1px_3px_color-mix(in_oklab,var(--foreground)_40%,transparent)]",
          // the leading edge moves faster than the trailing one, which stretches the thumb mid-flip without leaving the track
          "motion-safe:[transition-property:left,right,background-color] motion-safe:ease-flow",
          "data-[state=checked]:left-[calc(var(--toggle-inset)+var(--toggle-travel))] data-[state=checked]:right-(--toggle-inset) motion-safe:data-[state=checked]:[transition-duration:var(--transition-duration-toggle-trail),var(--transition-duration-toggle-lead),var(--transition-duration-toggle-fill)] motion-safe:group-active:not-group-disabled:data-[state=checked]:left-[calc(var(--toggle-inset)+var(--toggle-travel)-var(--toggle-squeeze))]",
          "data-[state=unchecked]:left-(--toggle-inset) data-[state=unchecked]:right-[calc(var(--toggle-inset)+var(--toggle-travel))] motion-safe:data-[state=unchecked]:[transition-duration:var(--transition-duration-toggle-lead),var(--transition-duration-toggle-trail),var(--transition-duration-toggle-fill)] motion-safe:group-active:not-group-disabled:data-[state=unchecked]:right-[calc(var(--toggle-inset)+var(--toggle-travel)-var(--toggle-squeeze))]",
        )}
      />
    </Switch.Root>
  );

  if (!label) return control;

  return (
    <div className={cn("group/toggle flex items-start gap-3", className)} data-disabled={disabled ? "" : undefined}>
      {control}
      <div className="grid gap-0.5">
        <label htmlFor={controlId} className="cursor-pointer text-sm leading-7 font-medium group-data-[disabled]/toggle:cursor-not-allowed group-data-[disabled]/toggle:opacity-60">
          {label}
        </label>
        {description ? (
          <p id={descriptionId} className="text-sm text-muted-foreground group-data-[disabled]/toggle:opacity-60">
            {description}
          </p>
        ) : null}
      </div>
    </div>
  );
}
