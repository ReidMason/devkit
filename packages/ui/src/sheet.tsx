import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { createContext, use, type ComponentProps } from "react";
import { CloseIcon } from "./alert-icons";
import { cn } from "./cn";
import { overlayCloseButton, overlayScrim, overlaySlide, overlaySurface } from "./overlay";
import { useReturnFocus } from "./return-focus";
import { titleType } from "./typography";

export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;

const SideContext = createContext<"top" | "bottom" | "left" | "right">("right");

const sheetVariants = cva(cn(overlaySurface, overlaySlide, "fixed flex flex-col overflow-hidden rounded-none outline-none"), {
  variants: {
    side: {
      right: "inset-y-0 right-0 w-full [--slide-from:100%_0] sm:rounded-l-4xl",
      left: "inset-y-0 left-0 w-full [--slide-from:-100%_0] sm:rounded-r-4xl",
      top: "inset-x-0 top-0 max-h-[85dvh] rounded-b-4xl [--slide-from:0_-100%]",
      bottom: "inset-x-0 bottom-0 max-h-[85dvh] rounded-t-4xl [--slide-from:0_100%]",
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
});

export type SheetContentProps = ComponentProps<typeof DialogPrimitive.Content> &
  VariantProps<typeof sheetVariants> & { showCloseButton?: boolean; overlayClassName?: string };

export function SheetContent({
  side = "right",
  size,
  showCloseButton = true,
  overlayClassName,
  className,
  children,
  onCloseAutoFocus,
  ...props
}: SheetContentProps) {
  const returnFocus = useReturnFocus(onCloseAutoFocus);
  const resolvedSide = side ?? "right";
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay
        data-slot="sheet-overlay"
        className={cn(overlayScrim, overlayClassName)}
      />
      <DialogPrimitive.Content
        data-slot="sheet-content"
        data-side={resolvedSide}
        {...props}
        onCloseAutoFocus={returnFocus.onCloseAutoFocus}
        className={cn(sheetVariants({ side: resolvedSide, size }), className)}
      >
        {returnFocus.rememberOpener}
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
            className={cn(overlayCloseButton, "top-3 right-3")}
          >
            <CloseIcon className="size-5" />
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
      className={cn(titleType, "text-balance", className)}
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
