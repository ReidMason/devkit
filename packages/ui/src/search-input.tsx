import { useRef, useState, type ComponentProps } from "react";
import { cn } from "./cn";
import { Input, type InputProps } from "./input";

export type SearchInputProps = Omit<InputProps, "leading" | "trailing" | "type"> & {
  clearLabel?: string;
};

function Icon(props: ComponentProps<"svg">) {
  return <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true" {...props} />;
}

function SearchIcon() {
  return (
    <Icon>
      <circle cx="7" cy="7" r="4.5" />
      <path d="m10.5 10.5 3 3" />
    </Icon>
  );
}

function ClearIcon() {
  return (
    <Icon>
      <path d="m4 4 8 8M12 4l-8 8" />
    </Icon>
  );
}

// React ignores assigning .value directly; the prototype setter bypasses its tracker so the input event fires onChange.
const hideNativeClear = "[&_input::-webkit-search-cancel-button]:appearance-none";

const valueSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;

/** Search variant of Input with a leading icon, a clear button, and Escape to clear. */
export function SearchInput({ clearLabel = "Clear search", className, value, defaultValue, onChange, onKeyDown, ref, ...props }: SearchInputProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [inner, setInner] = useState(String(defaultValue ?? ""));
  const current = value === undefined ? inner : String(value);
  const editable = !props.disabled && !props.readOnly;

  function setRef(node: HTMLInputElement | null) {
    inputRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  }

  function clear() {
    const input = inputRef.current;
    if (!input) return;
    valueSetter?.call(input, "");
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.focus();
  }

  return (
    <Input
      {...props}
      ref={setRef}
      type="search"
      className={cn(hideNativeClear, className)}
      value={value}
      defaultValue={value === undefined ? defaultValue : undefined}
      leading={<SearchIcon />}
      trailing={
        editable && current !== "" ? (
          <button
            type="button"
            aria-label={clearLabel}
            onClick={clear}
            className="-mr-1 flex size-6 items-center justify-center rounded-sm hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ClearIcon />
          </button>
        ) : undefined
      }
      onChange={(event) => {
        setInner(event.target.value);
        onChange?.(event);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.key === "Escape" && editable && current !== "" && !event.defaultPrevented) {
          event.preventDefault();
          event.stopPropagation();
          clear();
        }
      }}
    />
  );
}
