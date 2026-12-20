import { useState, type ComponentProps } from "react";
import { cn } from "./cn";

const trackColor = {
  primary: "data-[state=checked]:bg-primary",
  secondary: "data-[state=checked]:bg-secondary-foreground",
  tertiary: "data-[state=checked]:bg-tertiary",
  destructive: "data-[state=checked]:bg-destructive",
} as const;

export type ToggleProps = Omit<ComponentProps<"button">, "color" | "children" | "type" | "role"> & {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  color?: keyof typeof trackColor;
};

export function Toggle({
  checked: controlled,
  defaultChecked = false,
  onCheckedChange,
  color = "primary",
  className,
  onClick,
  ...props
}: ToggleProps) {
  const [internal, setInternal] = useState(defaultChecked);
  const checked = controlled ?? internal;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      data-state={checked ? "checked" : "unchecked"}
      {...props}
      className={cn(
        "group relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full bg-input shadow-[inset_0_1px_3px_color-mix(in_oklab,var(--foreground)_35%,transparent)] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 motion-safe:transition-colors motion-safe:duration-300",
        trackColor[color],
        className,
      )}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        if (controlled === undefined) setInternal(!checked);
        onCheckedChange?.(!checked);
      }}
    >
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-y-0.5 rounded-full bg-background shadow-[0_1px_3px_color-mix(in_oklab,var(--foreground)_40%,transparent)]",
          // the leading edge moves faster than the trailing one, which stretches the thumb mid-flip without leaving the track
          "motion-safe:[transition-property:left,right] motion-safe:ease-[cubic-bezier(0.25,1,0.5,1)]",
          checked
            ? "left-[1.375rem] right-0.5 motion-safe:[transition-duration:350ms,200ms] motion-safe:group-active:not-group-disabled:left-[1.125rem]"
            : "left-0.5 right-[1.375rem] motion-safe:[transition-duration:200ms,350ms] motion-safe:group-active:not-group-disabled:right-[1.125rem]",
        )}
      />
    </button>
  );
}
