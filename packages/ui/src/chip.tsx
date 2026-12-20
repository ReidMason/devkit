import { createContext, useContext, useState, type ComponentProps, type KeyboardEvent } from "react";
import { cn } from "./cn";
import { focusRing } from "./focus-ring";

type GroupContext = {
  isPressed: (value: string) => boolean;
  toggle: (value: string) => void;
  disabled: boolean;
};

const ChipGroupContext = createContext<GroupContext | null>(null);

const chipClass =
  "inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-input bg-secondary px-3 text-sm font-medium whitespace-nowrap text-secondary-foreground select-none hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60 aria-pressed:border-transparent aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:hover:text-primary-foreground motion-safe:transition-colors motion-safe:duration-200";

export type ChipProps = Omit<ComponentProps<"button">, "aria-pressed" | "value" | "type"> & {
  value?: string;
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
};

export function Chip({
  value,
  pressed,
  defaultPressed = false,
  onPressedChange,
  disabled,
  onClick,
  className,
  ...props
}: ChipProps) {
  const group = useContext(ChipGroupContext);
  const [uncontrolled, setUncontrolled] = useState(defaultPressed);
  const inGroup = group !== null && value !== undefined;
  const isPressed = inGroup ? group.isPressed(value) : (pressed ?? uncontrolled);

  return (
    <button
      {...props}
      type="button"
      aria-pressed={isPressed}
      disabled={disabled || group?.disabled}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        if (inGroup) {
          group.toggle(value);
          return;
        }
        if (pressed === undefined) setUncontrolled(!isPressed);
        onPressedChange?.(!isPressed);
      }}
      className={cn(chipClass, focusRing, className)}
    >
      {props.children}
    </button>
  );
}

type ChipGroupBase = Omit<ComponentProps<"div">, "defaultValue" | "onChange" | "role"> & { disabled?: boolean };

export type ChipGroupProps = ChipGroupBase &
  (
    | {
        type: "single";
        value?: string;
        defaultValue?: string;
        onValueChange?: (value: string | undefined) => void;
      }
    | {
        type: "multiple";
        value?: readonly string[];
        defaultValue?: readonly string[];
        onValueChange?: (value: string[]) => void;
      }
  );

export function ChipGroup(props: ChipGroupProps) {
  const { type, value, defaultValue, onValueChange, disabled = false, className, onKeyDown, ...rest } = props;
  const [uncontrolled, setUncontrolled] = useState<readonly string[]>(toList(defaultValue));
  const selected = value !== undefined ? toList(value) : uncontrolled;

  function toggle(chip: string) {
    const on = selected.includes(chip);
    let next: string[];
    if (type === "single") next = on ? [] : [chip];
    else next = on ? selected.filter((v) => v !== chip) : [...selected, chip];
    if (value === undefined) setUncontrolled(next);
    if (type === "single") (onValueChange as ((v: string | undefined) => void) | undefined)?.(next[0]);
    else (onValueChange as ((v: string[]) => void) | undefined)?.(next);
  }

  function move(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const chips = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"));
    const index = chips.indexOf(document.activeElement as HTMLButtonElement);
    if (index === -1) return;
    const targets: Record<string, number> = {
      ArrowRight: (index + 1) % chips.length,
      ArrowDown: (index + 1) % chips.length,
      ArrowLeft: (index - 1 + chips.length) % chips.length,
      ArrowUp: (index - 1 + chips.length) % chips.length,
      Home: 0,
      End: chips.length - 1,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    chips[target]?.focus();
  }

  return (
    <ChipGroupContext value={{ isPressed: (v) => selected.includes(v), toggle, disabled }}>
      <div {...rest} role="group" onKeyDown={move} className={cn("flex flex-wrap gap-2", className)} />
    </ChipGroupContext>
  );
}

function toList(value: string | readonly string[] | undefined): readonly string[] {
  if (value === undefined) return [];
  return typeof value === "string" ? [value] : value;
}
