import { useEffect, useRef, useState, type ComponentProps } from "react";
import { cn } from "./cn";

const trackColor = {
  primary: "data-[state=checked]:bg-primary",
  secondary: "data-[state=checked]:bg-secondary",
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

  // stretch only after a change, never on mount
  const [flipped, setFlipped] = useState(false);
  const mounted = useRef(false);
  useEffect(() => {
    if (mounted.current) setFlipped(true);
    mounted.current = true;
  }, [checked]);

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
          "pointer-events-none absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-background shadow-[0_1px_3px_color-mix(in_oklab,var(--foreground)_40%,transparent)]",
          "motion-safe:transition-[translate,width] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.34,1.4,0.64,1)]",
          checked ? "translate-x-5" : "translate-x-0",
          // stretches toward the thumb's resting edge so it stays inside the track
          "motion-safe:group-active:not-group-disabled:w-7",
          checked && "motion-safe:group-active:not-group-disabled:translate-x-4",
          // alternating keyframe names restart the animation on every flip
          flipped && (checked ? "motion-safe:animate-[toggle-stretch-a_350ms_ease-in-out]" : "motion-safe:animate-[toggle-stretch-b_350ms_ease-in-out]"),
        )}
      />
    </button>
  );
}
