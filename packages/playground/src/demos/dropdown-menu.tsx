import {
  Button,
  Dialog,
  DialogBody,
  DialogCloseButton,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuItemIcon,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@reidmason/ui";
import { useState } from "react";
import { Themed } from "../themed";
export const title = "Dropdown menu";

const icon = (d: string) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

function RowActions({ defaultOpen, container }: { defaultOpen?: boolean; container?: HTMLElement | null }) {
  return (
    <DropdownMenu defaultOpen={defaultOpen} modal={!defaultOpen}>
      <DropdownMenuTrigger asChild>
        <Button size="icon" variant="secondary" aria-label="Snippet actions">
          <svg aria-hidden viewBox="0 0 16 16" className="size-4" fill="currentColor">
            <circle cx="8" cy="3" r="1.4" />
            <circle cx="8" cy="8" r="1.4" />
            <circle cx="8" cy="13" r="1.4" />
          </svg>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        container={container}
        onFocusOutside={defaultOpen ? (e) => e.preventDefault() : undefined}
        onInteractOutside={defaultOpen ? (e) => e.preventDefault() : undefined}
      >
        <DropdownMenuItem>
          <DropdownMenuItemIcon>{icon("M2 14l1-4 8-8 3 3-8 8-4 1z")}</DropdownMenuItemIcon>
          Edit
          <DropdownMenuShortcut>⌘E</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <DropdownMenuItemIcon>{icon("M5 5h8v8H5zM3 11V3h8")}</DropdownMenuItemIcon>
          Duplicate
          <DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem disabled>
          <DropdownMenuItemIcon>{icon("M2 4h12v3H2zM3 7v6h10V7")}</DropdownMenuItemIcon>
          Archive
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem tone="destructive">
          <DropdownMenuItemIcon className="text-current">{icon("M3 4h10M6 4V2h4v2M5 4l.5 9h5L11 4")}</DropdownMenuItemIcon>
          Delete
          <DropdownMenuShortcut className="text-current opacity-80">⌫</DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Options() {
  const [hidden, setHidden] = useState(true);
  const [compact, setCompact] = useState(false);
  const [sort, setSort] = useState("updated");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary">View options</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Show</DropdownMenuLabel>
        <DropdownMenuCheckboxItem checked={hidden} onCheckedChange={setHidden} onSelect={(e) => e.preventDefault()}>
          Hidden files
        </DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem checked={compact} onCheckedChange={setCompact} onSelect={(e) => e.preventDefault()}>
          Compact rows
        </DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Sort by</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
          <DropdownMenuRadioItem value="updated" onSelect={(e) => e.preventDefault()}>
            Last updated
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="name" onSelect={(e) => e.preventDefault()}>
            Name
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="size" disabled>
            Size (unavailable)
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Submenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary">Card actions</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuGroup>
          <DropdownMenuItem>Open in new tab</DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Move to</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem>Work</DropdownMenuItem>
              <DropdownMenuItem>Reading list</DropdownMenuItem>
              <DropdownMenuItem>Homelab</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem tone="destructive">Remove card</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function OpensDialog() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary">Library actions</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onSelect={() => setOpen(true)}>Show details</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent size="sm" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>Library details</DialogTitle>
          </DialogHeader>
          <DialogBody>248 episodes in 12 folders.</DialogBody>
          <DialogCloseButton />
        </DialogContent>
      </Dialog>
    </>
  );
}

function ForcedOpen() {
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  return (
    <div ref={setHost} className="relative min-h-64">
      {host && <RowActions defaultOpen container={host} />}
    </div>
  );
}

export default function DropdownMenuDemoPage() {
  return (
    <>
      <Themed title="Dropdown menu: kebab row actions (icon trigger, shortcuts, disabled, destructive)">
        <RowActions />
      </Themed>
      <Themed title="Dropdown menu: forced open">
        <ForcedOpen />
      </Themed>
      <Themed title="Dropdown menu: checkbox and radio items">
        <Options />
      </Themed>
      <Themed title="Dropdown menu: sub menu">
        <Submenu />
      </Themed>
      <Themed title="Dropdown menu: opens a dialog">
        <OpensDialog />
      </Themed>
    </>
  );
}
