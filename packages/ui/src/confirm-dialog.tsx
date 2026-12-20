import { useState, type ReactNode } from "react";
import { Button } from "./button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./dialog";
import { HoldToDelete } from "./hold-to-delete";

export type ConfirmDialogProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "default" | "destructive";
  holdToConfirm?: boolean;
  holdDuration?: number;
  onConfirm: () => void | Promise<void>;
  container?: HTMLElement | null;
};

export function ConfirmDialog({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  trigger,
  title,
  description,
  children,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "default",
  holdToConfirm = false,
  holdDuration,
  onConfirm,
  container,
}: ConfirmDialogProps) {
  const [innerOpen, setInnerOpen] = useState(defaultOpen);
  const [loading, setLoading] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const open = openProp ?? innerOpen;
  const destructive = tone === "destructive";

  const setOpen = (next: boolean) => {
    if (loading) return;
    setInnerOpen(next);
    onOpenChange?.(next);
  };

  const confirm = async () => {
    setLoading(true);
    try {
      await onConfirm();
      setLoading(false);
      setInnerOpen(false);
      onOpenChange?.(false);
    } catch (error) {
      setLoading(false);
      setAttempt((n) => n + 1);
      throw error;
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger}
      <DialogContent size="sm" container={container} dismissible={!destructive && !loading} aria-busy={loading || undefined}>
        <DialogHeader className="border-b-0 pb-0">
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        {children && <div className="px-5 pt-3 text-sm">{children}</div>}
        <DialogFooter className="mt-4">
          <DialogClose asChild>
            <Button variant="outline" disabled={loading}>
              {cancelLabel}
            </Button>
          </DialogClose>
          {destructive && holdToConfirm ? (
            <HoldToDelete key={attempt} holdDuration={holdDuration} disabled={loading} onComplete={confirm}>
              {confirmLabel}
            </HoldToDelete>
          ) : (
            <Button variant={destructive ? "destructive" : "primary"} loading={loading} onClick={confirm}>
              {confirmLabel}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
