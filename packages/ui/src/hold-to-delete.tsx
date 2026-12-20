import { useEffect, useRef, useState, type ComponentProps, type CSSProperties } from "react";
import { cn } from "./cn";

type Phase = "idle" | "holding" | "done";

type OwnedProps =
  | "onClick"
  | "onPointerDown"
  | "onPointerUp"
  | "onPointerLeave"
  | "onPointerCancel"
  | "onKeyDown"
  | "onKeyUp"
  | "onBlur"
  | "onContextMenu"
  | "style";

export type HoldToDeleteProps = Omit<ComponentProps<"button">, OwnedProps> & {
  onComplete: () => void;
  holdDuration?: number;
};

export function HoldToDelete({
  onComplete,
  holdDuration = 1500,
  disabled,
  className,
  children,
  ...props
}: HoldToDeleteProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  const heldKey = useRef<string>(undefined);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => () => clearTimeout(timer.current), []);

  const start = () => {
    if (disabled || phase !== "idle") return;
    setPhase("holding");
    timer.current = setTimeout(() => {
      setPhase("done");
      onCompleteRef.current();
    }, holdDuration);
  };

  const cancel = () => {
    clearTimeout(timer.current);
    heldKey.current = undefined;
    setPhase((current) => (current === "holding" ? "idle" : current));
  };

  const filled = phase !== "idle";

  return (
    <button
      type="button"
      {...props}
      data-state={phase}
      disabled={disabled || phase === "done"}
      style={{ "--hold-duration": `${holdDuration}ms` } as CSSProperties}
      className={cn(
        "relative inline-flex h-9 shrink-0 items-center justify-center overflow-hidden rounded-md bg-destructive/15 px-4 py-2 text-sm font-medium whitespace-nowrap text-destructive outline-none select-none touch-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed",
        phase !== "done" && "disabled:opacity-50",
        className,
      )}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
        start();
      }}
      onContextMenu={(e) => e.preventDefault()}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          heldKey.current = e.key;
          start();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === heldKey.current) cancel();
      }}
      onBlur={cancel}
    >
      <span
        aria-hidden
        className={cn(
          "absolute inset-0 bg-destructive transition-transform",
          filled
            ? "translate-x-0 duration-(--hold-duration) ease-linear"
            : "-translate-x-full duration-300 ease-out motion-reduce:duration-0",
        )}
      />
      <span
        className={cn(
          "relative transition-colors",
          filled ? "text-destructive-foreground delay-[calc(var(--hold-duration)/2)] duration-150" : "duration-150",
        )}
      >
        {children}
      </span>
    </button>
  );
}
