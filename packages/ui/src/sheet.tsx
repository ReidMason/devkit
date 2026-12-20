import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { createContext, use, type ComponentProps } from "react";
import { cn } from "./cn";
import { focusRing } from "./focus-ring";

export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;

const SideContext = createContext<"top" | "bottom" | "left" | "right">("right");

const sheetVariants = cva(
  "fixed z-50 flex flex-col bg-popover text-popover-foreground outline-none motion-safe:duration-250 motion-safe:ease-out motion-safe:data-[state=open]:animate-[sheet-in_250ms_ease-out] motion-safe:data-[state=closed]:animate-[sheet-out_200ms_ease-in]",
  {
    variants: {
      side: {
        right:
          "inset-y-0 right-0 w-full border-l border-border [--sheet-from-x:100%] shadow-[-10px_0_30px_-8px_color-mix(in_oklab,var(--foreground)_30%,transparent)]",
        left: "inset-y-0 left-0 w-full border-r border-border [--sheet-from-x:-100%] shadow-[10px_0_30px_-8px_color-mix(in_oklab,var(--foreground)_30%,transparent)]",
        top: "inset-x-0 top-0 max-h-[85dvh] border-b border-border [--sheet-from-y:-100%] shadow-[0_10px_30px_-8px_color-mix(in_oklab,var(--foreground)_30%,transparent)]",
        bottom:
          "inset-x-0 bottom-0 max-h-[85dvh] rounded-t-xl border-t border-border [--sheet-from-y:100%] shadow-[0_-10px_30px_-8px_color-mix(in_oklab,var(--foreground)_30%,transparent)]",
      },
      size: { sm: "", md: "", lg: "" },
    },
    compoundVariants: [
      { side: ["left", "right"], size: "sm", class: "sm:max-w-xs" },
      { side: ["left", "right"], size: "md", class: "sm:max-w-md" },
      { side: ["left", "right"], size: "lg", class: "sm:max-w-2xl" },
      { side: ["top", "bottom"], size: "sm", class: "h-auto min-h-48" },
      { side: ["top", "bottom"], size: "md", class: "h-auto min-h-72" },
      { side: ["top", "bottom"], size: "lg", class: "h-[85dvh]" },
    ],
    defaultVariants: { side: "right", size: "md" },
  },
);

export type SheetContentProps = ComponentProps<typeof DialogPrimitive.Content> &
  VariantProps<typeof sheetVariants> & { showCloseButton?: boolean; overlayClassName?: string };

export function SheetContent({
  side = "right",
  size,
  showCloseButton = true,
  overlayClassName,
  className,
  children,
  ...props
}: SheetContentProps) {
  const resolvedSide = side ?? "right";
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay
        data-slot="sheet-overlay"
        className={cn(
          "fixed inset-0 z-50 bg-[color-mix(in_oklab,black_55%,transparent)] motion-safe:data-[state=open]:animate-[scrim-in_250ms_ease-out] motion-safe:data-[state=closed]:animate-[scrim-out_200ms_ease-in]",
          overlayClassName,
        )}
      />
      <DialogPrimitive.Content
        data-slot="sheet-content"
        data-side={resolvedSide}
        {...props}
        className={cn(sheetVariants({ side: resolvedSide, size }), className)}
      >
        <SideContext value={resolvedSide}>
          {resolvedSide === "bottom" && (
            <span
              aria-hidden
              data-slot="sheet-handle"
              className="mx-auto mt-2.5 -mb-1 h-1.5 w-10 shrink-0 rounded-full bg-input"
            />
          )}
          {children}
        </SideContext>
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="sheet-close"
            aria-label="Close"
            className={cn(
              "absolute top-3 right-3 inline-flex size-10 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-accent-foreground active:bg-accent-foreground/15 motion-safe:transition-colors",
              focusRing,
            )}
          >
            <svg
              aria-hidden
              viewBox="0 0 16 16"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            >
              <path d="M4 4l8 8M12 4l-8 8" />
            </svg>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function SheetHeader({ className, ...props }: ComponentProps<"div">) {
  const side = use(SideContext);
  return (
    <div
      data-slot="sheet-header"
      className={cn(
        "flex shrink-0 flex-col gap-1 border-b border-border px-5 py-4 pr-16",
        side === "bottom" && "pt-3",
        className,
      )}
      {...props}
    />
  );
}

export function SheetTitle({ className, ...props }: ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="sheet-title"
      className={cn("text-base leading-6 font-semibold text-balance", className)}
      {...props}
    />
  );
}

export function SheetDescription({ className, ...props }: ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-sm leading-5 text-muted-foreground", className)}
      {...props}
    />
  );
}

export function SheetBody({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-body"
      className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 text-sm", className)}
      {...props}
    />
  );
}

export function SheetFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn(
        "flex shrink-0 flex-col-reverse gap-2 border-t border-border bg-popover px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    />
  );
}
