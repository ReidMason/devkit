import * as Switch from "@radix-ui/react-switch";
import type { ComponentProps } from "react";
import { cn } from "./cn";
import { focusRing } from "./focus-ring";

const trackColor = {
  primary: "data-[state=checked]:bg-primary",
  secondary: "data-[state=checked]:bg-muted-foreground",
  tertiary: "data-[state=checked]:bg-tertiary",
  destructive: "data-[state=checked]:bg-destructive",
} as const;

export type ToggleProps = Omit<ComponentProps<typeof Switch.Root>, "color" | "children" | "asChild"> & {
  color?: keyof typeof trackColor;
};

export function Toggle({ color = "primary", className, ...props }: ToggleProps) {
  return (
    <Switch.Root
      {...props}
      className={cn(
        "group relative inline-flex shrink-0 cursor-pointer items-center rounded-full bg-input shadow-[inset_0_1px_3px_color-mix(in_oklab,var(--foreground)_35%,transparent)] disabled:cursor-not-allowed disabled:opacity-50 motion-safe:transition-colors motion-safe:duration-300",
        focusRing,
        trackColor[color],
        className,
        "h-7 w-12 [--toggle-inset:0.125rem] [--toggle-travel:1.25rem] [--toggle-squeeze:0.25rem]",
      )}
    >
      <Switch.Thumb
        className={cn(
          "pointer-events-none absolute inset-y-(--toggle-inset) rounded-full bg-thumb shadow-[0_1px_3px_color-mix(in_oklab,var(--foreground)_40%,transparent)]",
          // the leading edge moves faster than the trailing one, which stretches the thumb mid-flip without leaving the track
          "motion-safe:[transition-property:left,right] motion-safe:ease-[cubic-bezier(0.25,1,0.5,1)]",
          "data-[state=checked]:left-[calc(var(--toggle-inset)+var(--toggle-travel))] data-[state=checked]:right-(--toggle-inset) motion-safe:data-[state=checked]:[transition-duration:350ms,200ms] motion-safe:group-active:not-group-disabled:data-[state=checked]:left-[calc(var(--toggle-inset)+var(--toggle-travel)-var(--toggle-squeeze))]",
          "data-[state=unchecked]:left-(--toggle-inset) data-[state=unchecked]:right-[calc(var(--toggle-inset)+var(--toggle-travel))] motion-safe:data-[state=unchecked]:[transition-duration:200ms,350ms] motion-safe:group-active:not-group-disabled:data-[state=unchecked]:right-[calc(var(--toggle-inset)+var(--toggle-travel)-var(--toggle-squeeze))]",
        )}
      />
    </Switch.Root>
  );
}
