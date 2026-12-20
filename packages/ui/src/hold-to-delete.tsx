import { useEffect, useRef, useState, type ComponentProps, type CSSProperties } from "react";
import { cn } from "./cn";

type Phase = "idle" | "holding" | "done";

export type HoldToDeleteProps = Omit<ComponentProps<"button">, "onClick"> & {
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
    setPhase((current) => (current === "holding" ? "idle" : current));
  };

  const filled = phase !== "idle";

  return (
    <button
      type="button"
      data-state={phase}
      disabled={disabled || phase === "done"}
      style={{ "--hold-duration": `${holdDuration}ms` } as CSSProperties}
      className={cn(
        "relative inline-flex h-9 shrink-0 items-center justify-center overflow-hidden rounded-md bg-destructive/15 px-4 py-2 text-sm font-medium whitespace-nowrap text-destructive outline-none select-none touch-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      onPointerDown={start}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) start();
      }}
      onKeyUp={cancel}
      onBlur={cancel}
      {...props}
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
