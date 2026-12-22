import * as ToastPrimitive from "@radix-ui/react-toast";
import { type ComponentProps, type ReactNode, useState, useSyncExternalStore } from "react";
import { CloseIcon, InfoIcon, SuccessIcon, WarningIcon, DestructiveIcon } from "./alert-icons";
import { cn } from "./cn";
import { focusRing } from "./focus-ring";
import { overlaySurface } from "./overlay";
import { toastStore, type ToastOptions, type ToastRecord, type ToastVariant } from "./toast-store";
import { SpinnerIcon } from "./toast-icons";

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
  loading: SpinnerIcon,
} as const;

const tones = {
  default: "[--tone:var(--foreground)]",
  loading: "[--tone:var(--primary)]",
  success: "[--tone:var(--success)]",
  error: "[--tone:var(--destructive)]",
  info: "[--tone:var(--info)]",
  warning: "[--tone:var(--warning)]",
} as const;

const itemMotion =
  "motion-safe:data-[state=open]:animate-[toast-in_250ms_cubic-bezier(0.22,1,0.36,1)] motion-safe:data-[state=closed]:animate-[toast-out_200ms_ease-in_forwards] motion-safe:data-[swipe=move]:translate-x-(--radix-toast-swipe-move-x) motion-safe:data-[swipe=cancel]:translate-x-0 motion-safe:data-[swipe=cancel]:transition-transform motion-safe:data-[swipe=end]:animate-[toast-swipe-out_200ms_ease-out_forwards]";

function ToastItem({ record, defaultDuration }: { record: ToastRecord; defaultDuration: number }) {
  const [paused, setPaused] = useState(false);
  const { id, variant, title, description, action, open } = record;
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
      data-slot="toast"
      data-variant={variant}
      aria-busy={variant === "loading" || undefined}
      className={cn(
        overlaySurface,
        "group relative flex w-full touch-pan-y items-start gap-3 overflow-hidden py-3 pr-2 pl-3.5 text-sm",
        tones[variant],
        itemMotion,
      )}
    >
      <span aria-hidden data-slot="liquid" className="hidden"><i data-drop /><i data-body /></span>
      {Icon && (
        <Icon className="mt-px size-5 shrink-0 text-[color-mix(in_oklab,var(--tone)_55%,var(--foreground))]" />
      )}
      <div className="grid min-w-0 flex-1 gap-1">
        <ToastPrimitive.Title className="font-medium">{title}</ToastPrimitive.Title>
        {description && (
          <ToastPrimitive.Description className="text-popover-foreground/80">{description}</ToastPrimitive.Description>
        )}
        {action && (
          <ToastPrimitive.Action
            altText={action.label}
            onClick={action.onClick}
            className={cn(
              "mt-1 inline-flex h-8 w-fit items-center rounded-md border border-input bg-background px-3 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground active:bg-accent-foreground/15",
              focusRing,
            )}
          >
            {action.label}
          </ToastPrimitive.Action>
        )}
      </div>
      <ToastPrimitive.Close
        aria-label="Dismiss notification"
        className={cn(
          "-my-1 inline-flex size-9 shrink-0 items-center justify-center rounded-md text-popover-foreground/70 transition-colors hover:bg-foreground/10 hover:text-popover-foreground active:bg-foreground/15",
          focusRing,
        )}
      >
        <CloseIcon className="size-4" />
      </ToastPrimitive.Close>
      {timed && (
        <span
          aria-hidden
          data-testid="toast-countdown"
          data-paused={paused || undefined}
          style={{ animationDuration: `${duration}ms` }}
          className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-[color-mix(in_oklab,var(--tone)_70%,var(--popover))] motion-reduce:hidden motion-safe:animate-[toast-countdown_linear_forwards] data-[paused]:[animation-play-state:paused]"
        />
      )}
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
  const visible = records.slice(-limit);
  return (
    <ToastPrimitive.Provider swipeDirection={swipeDirection} duration={duration} label={label}>
      {visible.map((record) => (
        <ToastItem key={record.id} record={record} defaultDuration={duration} />
      ))}
      <ToastPrimitive.Viewport
        label={label}
        className={cn(
          "fixed inset-x-0 bottom-0 z-[100] m-0 flex max-h-screen list-none flex-col gap-2 p-4 outline-none sm:right-0 sm:left-auto sm:w-[26rem]",
          className,
        )}
        {...props}
      />
    </ToastPrimitive.Provider>
  );
}
