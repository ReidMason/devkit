import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
} from "react";
import { buttonVariants, type ButtonProps } from "./button";
import { cn } from "./cn";

const slideIn = "translate-x-0 duration-(--hold-duration) ease-linear";
const slideOutBase = "duration-300 ease-out motion-reduce:duration-0";
const slideOut = `-translate-x-[101%] ${slideOutBase}`;
// counter-translates the fill so the inverted label stays put while the fill slides
const slideOutCounter = `translate-x-[101%] ${slideOutBase}`;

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
  tremor?: boolean;
  size?: Exclude<ButtonProps["size"], "icon" | null | undefined>;
  hint?: string;
  holdingLabel?: string;
};

export function HoldToDelete({
  onComplete,
  holdDuration = 1500,
  tremor = false,
  size = "md",
  hint = "Hold to confirm",
  holdingLabel = "Release to cancel",
  disabled,
  className,
  children,
  ...props
}: HoldToDeleteProps) {
  const hintId = useId();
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
  const holding = phase === "holding";
  const labels = (
    <>
      <span className={cn("col-start-1 row-start-1", holding && "opacity-0")}>{children}</span>
      <span aria-hidden className={cn("col-start-1 row-start-1", !holding && "opacity-0")}>{holdingLabel}</span>
    </>
  );

  return (
    <>
      <button
        type="button"
        {...props}
        aria-describedby={cn(props["aria-describedby"], hintId)}
        data-state={phase}
        disabled={disabled}
        aria-disabled={phase === "done" || undefined}
        style={{ "--hold-duration": `${holdDuration}ms` } as CSSProperties}
        className={cn(
          buttonVariants({ variant: null, size }),
          "relative cursor-pointer overflow-hidden bg-destructive/15 text-destructive select-none touch-none aria-disabled:cursor-not-allowed",
          "motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.34,1.56,0.64,1)]",
          phase === "holding" &&
            "motion-safe:scale-[0.97] motion-safe:duration-100 motion-safe:ease-out",
          phase === "holding" &&
            tremor &&
            "motion-safe:animate-[hold-tremor_70ms_linear_calc(var(--hold-duration)*0.6)_infinite]",
          phase === "done" && "motion-safe:animate-[hold-pop_450ms_ease-out]",
          className,
        )}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          if (e.currentTarget.hasPointerCapture(e.pointerId))
            e.currentTarget.releasePointerCapture(e.pointerId);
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
        <span className="relative grid justify-items-center">
          {labels}
        </span>
        <span
          aria-hidden
          className={cn(
            "absolute inset-0 overflow-hidden bg-destructive transition-transform",
            filled ? slideIn : slideOut,
          )}
        >
          <span
            className={cn(
              "absolute inset-0 grid place-items-center text-destructive-foreground transition-transform",
              filled ? slideIn : slideOutCounter,
            )}
          >
            <span className="grid justify-items-center">{labels}</span>
          </span>
        </span>
      </button>
      <span id={hintId} className="sr-only">
        {hint}
      </span>
    </>
  );
}
