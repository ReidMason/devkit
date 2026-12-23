import { useLayoutEffect, useRef, type ComponentProps } from "react";
import { cn } from "./cn";
import { controlSurface } from "./control";
import { useFieldControl } from "./field";

export type TextareaProps = ComponentProps<"textarea"> & {
  invalid?: boolean;
  autoGrow?: boolean;
};

export function Textarea({ invalid, autoGrow = false, className, ref, onInput, ...props }: TextareaProps) {
  const { invalid: isInvalid, ...control } = useFieldControl({ ...props, invalid });
  const inner = useRef<HTMLTextAreaElement | null>(null);

  const fit = () => {
    const el = inner.current;
    if (!autoGrow || !el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  };

  useLayoutEffect(fit);

  return (
    <textarea
      rows={3}
      {...props}
      {...control}
      data-invalid={isInvalid || undefined}
      ref={(node) => {
        inner.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      onInput={(e) => {
        fit();
        onInput?.(e);
      }}
      className={cn(
        controlSurface,
        "min-h-20 w-full px-3 py-2 read-only:bg-muted motion-safe:transition-colors motion-safe:duration-reveal-fade motion-safe:ease-flow",
        autoGrow ? "resize-none overflow-hidden" : "resize-y",
        className,
      )}
    />
  );
}
