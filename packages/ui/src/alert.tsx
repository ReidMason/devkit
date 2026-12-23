import { cva } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";
import { CloseIcon, DestructiveIcon, InfoIcon, SuccessIcon, WarningIcon } from "./alert-icons";
import { cn } from "./cn";
import { focusRing } from "./focus-ring";

type AlertVariant = "info" | "success" | "warning" | "destructive";

const icons = {
  info: InfoIcon,
  success: SuccessIcon,
  warning: WarningIcon,
  destructive: DestructiveIcon,
} as const;

const alertVariants = cva(
  "relative flex gap-3 border border-[color-mix(in_oklab,var(--tone)_28%,var(--border))] bg-[color-mix(in_oklab,var(--tone)_10%,var(--card))] text-sm text-foreground",
  {
    variants: {
      variant: {
        info: "[--tone:var(--info)]",
        success: "[--tone:var(--success)]",
        warning: "[--tone:var(--warning)]",
        destructive: "[--tone:var(--destructive)]",
      },
      layout: {
        alert: "items-start rounded-xl p-4",
        banner: "items-center rounded-none border-x-0 px-4 py-2",
      },
    },
    defaultVariants: { variant: "info", layout: "alert" },
  },
);

export type AlertProps = Omit<ComponentProps<"div">, "title"> & {
  variant?: AlertVariant;
  title?: ReactNode;
  action?: ReactNode;
  onDismiss?: () => void;
  dismissLabel?: string;
};

type BaseProps = AlertProps & { layout: "alert" | "banner" };

function AlertBase({
  variant = "info",
  layout,
  title,
  action,
  onDismiss,
  dismissLabel = "Dismiss",
  className,
  children,
  role,
  ...props
}: BaseProps) {
  const Icon = icons[variant];
  const banner = layout === "banner";
  const defaultRole = variant === "destructive" || variant === "warning" ? "alert" : "status";
  return (
    <div role={role ?? defaultRole} className={cn(alertVariants({ variant, layout }), className)} {...props}>
      <Icon className={cn("size-5 shrink-0 text-[color-mix(in_oklab,var(--tone)_55%,var(--foreground))]", !banner && "mt-px")} />
      <div className={cn("min-w-0 flex-1", banner ? "flex flex-wrap items-center gap-x-3 gap-y-1" : "grid gap-1")}>
        <div className={cn("min-w-0", banner ? "flex-1 basis-60" : "grid gap-1")}>
          {title && <p className={cn("font-medium", banner && "inline")}>{title}</p>}
          {children && (
            <div className={cn(banner && title && "ml-2 inline")}>{children}</div>
          )}
        </div>
        {action && <div className={cn("flex shrink-0 items-center gap-2", !banner && "mt-1")}>{action}</div>}
      </div>
      {onDismiss && (
        <button
          type="button"
          aria-label={dismissLabel}
          onClick={onDismiss}
          className={cn(
            "-my-1 -mr-1 inline-flex size-9 shrink-0 items-center justify-center rounded-full text-foreground/70 motion-safe:transition-colors motion-safe:duration-reveal-fade motion-safe:ease-flow hover:bg-foreground/10 hover:text-foreground active:bg-foreground/15",
            focusRing,
          )}
        >
          <CloseIcon className="size-4" />
        </button>
      )}
    </div>
  );
}

export function Alert(props: AlertProps) {
  return <AlertBase {...props} layout="alert" />;
}

export function Banner(props: AlertProps) {
  return <AlertBase {...props} layout="banner" />;
}
