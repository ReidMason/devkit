import * as ToastPrimitive from "@radix-ui/react-toast";
import { type ComponentProps, type ReactNode, useState, useSyncExternalStore } from "react";
import { CloseIcon, InfoIcon, SuccessIcon, WarningIcon, DestructiveIcon } from "./alert-icons";
import { buttonVariants } from "./button";
import { cn } from "./cn";
import { focusRing } from "./focus-ring";
import { overlaySurface } from "./overlay";
import { Spinner } from "./spinner";
import { toastStore, type ToastOptions, type ToastRecord, type ToastVariant } from "./toast-store";

type Message<T> = ReactNode | ((value: T) => ReactNode);
type PromiseMessages<T> = {
  loading: ReactNode;
  success: Message<T>;
  error: Message<unknown>;
};

const resolve = <T,>(message: Message<T>, value: T) =>
  typeof message === "function" ? (message as (value: T) => ReactNode)(value) : message;

const variantMethod = (variant: ToastVariant) => (title: ReactNode, options?: ToastOptions) =>
  toastStore.upsert(variant, title, options);

export const toast = Object.assign(variantMethod("default"), {
  success: variantMethod("success"),
  error: variantMethod("error"),
  info: variantMethod("info"),
  warning: variantMethod("warning"),
  dismiss: (id?: string) => toastStore.dismiss(id),
  promise<T>(promise: Promise<T>, messages: PromiseMessages<T>, options?: Omit<ToastOptions, "id">) {
    const id = toastStore.upsert("loading", messages.loading, { ...options, duration: Infinity });
    promise.then(
      (value) => toastStore.upsert("success", resolve(messages.success, value), { ...options, id }),
      (reason: unknown) => toastStore.upsert("error", resolve(messages.error, reason), { ...options, id }),
    );
    return promise;
  },
});

const icons = {
  success: SuccessIcon,
  error: DestructiveIcon,
  info: InfoIcon,
  warning: WarningIcon,
  loading: Spinner,
} as const;

const tones = {
  default: "[--tone:var(--foreground)]",
  loading: "[--tone:var(--primary)]",
  success: "[--tone:var(--success)]",
  error: "[--tone:var(--destructive)]",
  info: "[--tone:var(--info)]",
  warning: "[--tone:var(--warning)]",
} as const;

const itemMotion = cn(
  "motion-safe:transition-[grid-template-rows] motion-safe:duration-toast-in motion-safe:ease-flow motion-safe:starting:grid-rows-[0fr]",
  "motion-safe:data-[state=closed]:animate-[toast-out_var(--transition-duration-toast-out)_ease-in_forwards] motion-safe:data-[state=closed]:duration-toast-out motion-safe:data-[state=closed]:ease-in-out",
  "motion-safe:data-[swipe=move]:translate-x-(--radix-toast-swipe-move-x) motion-safe:data-[swipe=cancel]:translate-x-0 motion-safe:data-[swipe=cancel]:transition-transform",
  "motion-safe:data-[swipe=end]:animate-[toast-swipe-out_var(--transition-duration-toast-out)_ease-out_forwards]",
);

const pill = "[--pill:calc(100%-2.75rem)_34%_0]";

const surfaceMotion = cn(
  pill,
  "motion-safe:transition-[inset] motion-safe:delay-[calc(var(--transition-duration-toast-in)/4)] motion-safe:duration-[calc(var(--transition-duration-toast-in)*3/4)] motion-safe:ease-flow motion-safe:starting:[inset:var(--pill)]",
  "motion-safe:group-data-[state=closed]/toast:not-group-data-[swipe=end]/toast:[inset:var(--pill)] motion-safe:group-data-[state=closed]/toast:delay-0 motion-safe:group-data-[state=closed]/toast:duration-toast-out motion-safe:group-data-[state=closed]/toast:ease-in",
);

const contentMotion =
  "motion-safe:transition-opacity motion-safe:delay-toast-content motion-safe:duration-reveal-fade motion-safe:starting:opacity-0 motion-safe:group-data-[state=closed]/toast:opacity-0 motion-safe:group-data-[state=closed]/toast:delay-0 motion-safe:group-data-[state=closed]/toast:duration-[calc(var(--transition-duration-toast-out)/2)]";

function ToastItem({ record, open, defaultDuration }: { record: ToastRecord; open: boolean; defaultDuration: number }) {
  const [paused, setPaused] = useState(false);
  const { id, variant, title, description, action } = record;
  const duration = record.duration ?? defaultDuration;
  const Icon = variant === "default" ? null : icons[variant];
  const urgent = variant === "error" || variant === "warning";
  const timed = Number.isFinite(duration) && duration > 0;

  return (
    <ToastPrimitive.Root
      type={urgent ? "foreground" : "background"}
      open={open}
      duration={duration}
      onOpenChange={(next) => !next && toastStore.dismiss(id)}
      onPause={() => setPaused(true)}
      onResume={() => setPaused(false)}
      data-variant={variant}
      aria-busy={variant === "loading" || undefined}
      className={cn(
        "group/toast relative z-10 grid w-full touch-pan-y grid-cols-1 grid-rows-[1fr] text-sm outline-none data-[state=closed]:z-0 data-[state=closed]:grid-rows-[0fr]",
        tones[variant],
        itemMotion,
      )}
    >
      <div className="min-h-0">
        <div className="relative isolate mb-2 text-popover-foreground">
          <span
            aria-hidden
            data-slot="toast-surface"
            className={cn(
              overlaySurface,
              "absolute inset-0 -z-10 overflow-hidden rounded-2xl border-0 group-focus-visible/toast:ring-2 group-focus-visible/toast:ring-ring",
              surfaceMotion,
            )}
          >
            {timed && (
              <span className={cn("absolute inset-x-5.5 bottom-0 h-0.5 motion-reduce:hidden", contentMotion)}>
                <span
                  data-testid="toast-countdown"
                  data-paused={paused || undefined}
                  style={{ animationDuration: `${duration}ms` }}
                  className="block size-full origin-left rounded-full bg-[color-mix(in_oklab,var(--tone)_70%,var(--popover))] motion-safe:animate-[toast-countdown_linear_forwards] data-[paused]:[animation-play-state:paused]"
                />
              </span>
            )}
          </span>
          <div className={cn("flex items-start gap-3 py-3 pr-2 pl-4.5", contentMotion)}>
            {Icon && (
              <Icon className="mt-px size-5 shrink-0 text-[color-mix(in_oklab,var(--tone)_55%,var(--foreground))]" />
            )}
            <div className="grid min-w-0 flex-1 gap-1">
              <ToastPrimitive.Title data-slot="toast-title" className="font-medium">
                {title}
              </ToastPrimitive.Title>
              {description && (
                <ToastPrimitive.Description className="text-popover-foreground/80">{description}</ToastPrimitive.Description>
              )}
              {action && (
                <ToastPrimitive.Action
                  altText={action.label}
                  onClick={action.onClick}
                  className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-1 w-fit")}
                >
                  {action.label}
                </ToastPrimitive.Action>
              )}
            </div>
            <ToastPrimitive.Close
              aria-label="Dismiss notification"
              className={cn(
                "-my-1 inline-flex size-9 shrink-0 items-center justify-center rounded-full text-popover-foreground/70 hover:bg-foreground/10 hover:text-popover-foreground active:bg-foreground/15 motion-safe:transition-colors motion-safe:duration-press motion-safe:ease-flow",
                focusRing,
              )}
            >
              <CloseIcon className="size-4" />
            </ToastPrimitive.Close>
          </div>
        </div>
      </div>
    </ToastPrimitive.Root>
  );
}

export type ToasterProps = Omit<ComponentProps<typeof ToastPrimitive.Viewport>, "children"> & {
  duration?: number;
  limit?: number;
  swipeDirection?: "right" | "left" | "up" | "down";
};

export function Toaster({
  duration = 5000,
  limit = 4,
  swipeDirection = "right",
  label = "Notifications",
  className,
  ...props
}: ToasterProps) {
  const records = useSyncExternalStore(toastStore.subscribe, toastStore.getSnapshot, toastStore.getSnapshot);
  const visible = new Set(records.filter((record) => record.open).slice(-limit));
  return (
    <ToastPrimitive.Provider swipeDirection={swipeDirection} duration={duration} label={label}>
      {records.map((record) => (
        <ToastItem key={record.id} record={record} open={visible.has(record)} defaultDuration={duration} />
      ))}
      <ToastPrimitive.Viewport
        label={label}
        className={cn(
          "fixed inset-x-0 bottom-0 z-[100] m-0 flex max-h-screen list-none flex-col p-4 pb-2 outline-none sm:right-0 sm:left-auto sm:w-[26rem]",
          className,
        )}
        {...props}
      />
    </ToastPrimitive.Provider>
  );
}
