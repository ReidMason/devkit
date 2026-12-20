import * as RadioGroup from "@radix-ui/react-radio-group";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";
import { focusRing } from "./focus-ring";
import { useSlidingIndicator } from "./sliding-indicator";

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
        "group relative max-w-full gap-0 overflow-x-auto rounded-lg border border-input bg-secondary p-1 shadow-[inset_0_1px_3px_color-mix(in_oklab,var(--foreground)_25%,transparent)]",
        fullWidth ? "flex w-full" : "inline-flex",
        className,
      )}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute top-1 bottom-1 left-1 w-(--indicator-w) translate-x-[calc(var(--indicator-x)-0.25rem)] rounded-md bg-primary shadow-[0_1px_3px_color-mix(in_oklab,var(--foreground)_40%,transparent)] motion-safe:transition-[translate,width,scale] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.25,1,0.5,1)] motion-safe:group-has-[[role=radio]:active:not(:disabled)]:scale-x-95"
      />
      {options.map((option) => (
        <RadioGroup.Item
          key={option.value}
          value={option.value}
          disabled={option.disabled}
          className={cn(
            "relative z-10 inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md font-medium whitespace-nowrap text-secondary-foreground select-none hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60 aria-checked:text-primary-foreground aria-checked:hover:text-primary-foreground motion-safe:transition-colors motion-safe:duration-300",
            focusRing,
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
