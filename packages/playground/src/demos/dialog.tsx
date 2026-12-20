import {
  Button,
  ConfirmDialog,
  Dialog,
  DialogBody,
  DialogClose,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@reidmason/ui";
import { useState, type ReactNode } from "react";
import { Themed } from "../themed";
export const title = "Dialog";

// Radix portals to body, so each themed pane passes its own container to keep the .dark class
function Pane({ children }: { children: (container: HTMLElement | null) => ReactNode }) {
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  return (
    <div ref={setEl} className="flex flex-wrap items-center gap-3">
      {children(el)}
    </div>
  );
}

function SizeDemo({ size, container }: { size: "sm" | "md" | "lg"; container: HTMLElement | null }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Size {size}</Button>
      </DialogTrigger>
      <DialogContent size={size} container={container}>
        <DialogHeader>
          <DialogTitle>New bundle</DialogTitle>
          <DialogDescription>Group related tools so they install together.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <p>Bundles are saved to your workspace and can be shared with teammates.</p>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button>Create bundle</Button>
        </DialogFooter>
        <DialogCloseButton />
      </DialogContent>
    </Dialog>
  );
}

function ScrollDemo({ container }: { container: HTMLElement | null }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Scrolling body</Button>
      </DialogTrigger>
      <DialogContent container={container}>
        <DialogHeader>
          <DialogTitle>Release notes</DialogTitle>
          <DialogDescription>Header and footer stay put while the body scrolls.</DialogDescription>
        </DialogHeader>
        <DialogBody className="space-y-3">
          {Array.from({ length: 14 }, (_, i) => (
            <p key={i}>
              Build {140 + i}: improved sync reliability, fixed a crash when a library contains duplicate season
              folders, and trimmed startup time.
            </p>
          ))}
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button>Got it</Button>
          </DialogClose>
        </DialogFooter>
        <DialogCloseButton />
      </DialogContent>
    </Dialog>
  );
}

function LockedDemo({ container }: { container: HTMLElement | null }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Not dismissible</Button>
      </DialogTrigger>
      <DialogContent size="sm" dismissible={false} container={container}>
        <DialogHeader>
          <DialogTitle>Finish setup</DialogTitle>
          <DialogDescription>Escape and outside clicks are ignored. Use a button to leave.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button>Continue</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ConfirmDemo({
  container,
  label,
  ...props
}: { container: HTMLElement | null; label: string } & Partial<React.ComponentProps<typeof ConfirmDialog>>) {
  return (
    <ConfirmDialog
      container={container}
      trigger={
        <DialogTrigger asChild>
          <Button variant={props.tone === "destructive" ? "destructive" : "outline"}>{label}</Button>
        </DialogTrigger>
      }
      title="Remove “Media tools”?"
      description="Its 6 tools stay installed but will no longer be grouped."
      confirmLabel="Remove"
      onConfirm={() => new Promise<void>((r) => setTimeout(r, 1500))}
      {...props}
    />
  );
}

export default function DialogDemo() {
  return (
    <div className="grid gap-8">
      <Themed title="Dialog sizes and behaviour">
        <Pane>
          {(c) => (
            <>
              <SizeDemo size="sm" container={c} />
              <SizeDemo size="md" container={c} />
              <SizeDemo size="lg" container={c} />
              <ScrollDemo container={c} />
              <LockedDemo container={c} />
            </>
          )}
        </Pane>
      </Themed>
      <Themed title="ConfirmDialog">
        <Pane>
          {(c) => (
            <>
              <ConfirmDemo container={c} label="Default" title="Publish changes?" description="Everyone with access will see the update." confirmLabel="Publish" />
              <ConfirmDemo container={c} label="Destructive" tone="destructive" />
              <ConfirmDemo container={c} label="Destructive, hold" tone="destructive" holdToConfirm />
            </>
          )}
        </Pane>
      </Themed>
    </div>
  );
}
