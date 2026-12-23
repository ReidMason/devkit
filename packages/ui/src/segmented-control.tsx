import * as RadioGroup from "@radix-ui/react-radio-group";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";
import { focusRing } from "./focus-ring";
import { SlidingIndicator, useSlidingIndicator } from "./sliding-indicator";

const size = {
  sm: "h-8 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-5 text-base",
} as const;

export type SegmentedOption = {
  value: string;
  label: ReactNode;
  disabled?: boolean;
};

export type SegmentedControlProps = Omit<ComponentProps<typeof RadioGroup.Root>, "children" | "orientation" | "asChild"> & {
  options: readonly [SegmentedOption, SegmentedOption, ...SegmentedOption[]];
  size?: keyof typeof size;
  fullWidth?: boolean;
};

export function SegmentedControl({
  options,
  size: sizeKey = "md",
  fullWidth = false,
  className,
  ref,
  ...props
}: SegmentedControlProps) {
  const trackRef = useSlidingIndicator<HTMLDivElement>('[role="radio"][aria-checked="true"]');
  return (
    <RadioGroup.Root
      {...props}
      orientation="horizontal"
      ref={(node) => {
        trackRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      className={cn(
        "group/slider relative max-w-full gap-0 overflow-x-auto rounded-full bg-muted p-1",
        fullWidth ? "flex w-full" : "inline-flex",
        className,
      )}
    >
      <SlidingIndicator />
      {options.map((option) => (
        <RadioGroup.Item
          key={option.value}
          value={option.value}
          disabled={option.disabled}
          className={cn(
            "relative z-10 inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full font-medium whitespace-nowrap text-secondary-foreground select-none hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60 aria-checked:text-primary-foreground aria-checked:hover:text-primary-foreground motion-safe:transition-colors motion-safe:duration-stretch-lead motion-safe:ease-flow",
            focusRing,
            "focus-visible:ring-offset-muted",
            size[sizeKey],
            fullWidth && "flex-1",
          )}
        >
          {option.label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
