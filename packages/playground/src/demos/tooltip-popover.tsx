import {
  Button,
  Input,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  Tooltip,
  TooltipProvider,
} from "@reidmason/ui";
import { useState } from "react";
import { Themed } from "../themed";
export const title = "Tooltip & Popover";

function useHost() {
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  return { host, ref: setHost };
}

function Open({ children, className }: { children: (host: HTMLElement | null) => React.ReactNode; className?: string }) {
  const { host, ref } = useHost();
  return (
    <div ref={ref} className={className ?? "relative flex min-h-24 items-center justify-center"}>
      {host && children(host)}
    </div>
  );
}

function Tooltips() {
  return (
    <TooltipProvider delayDuration={300}>
      <div className="flex flex-wrap items-center gap-3">
        <Tooltip content="Sync now">
          <Button variant="secondary">Sync</Button>
        </Tooltip>
        <Tooltip content="Re-reads every library. Takes a minute on large collections." side="bottom">
          <Button variant="secondary">Rescan</Button>
        </Tooltip>
        <Tooltip content="Instant" delay={0} side="right">
          <Button variant="secondary">No delay</Button>
        </Tooltip>
        <Tooltip content="Sync is unavailable while offline">
          <span tabIndex={0} className="inline-flex rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none">
            <Button disabled>Disabled sync</Button>
          </span>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}

function TooltipSides() {
  return (
    <TooltipProvider>
      <div className="grid grid-cols-2 gap-x-4 gap-y-16 py-10 sm:grid-cols-4">
        {(["top", "right", "bottom", "left"] as const).map((side) => (
          <Open key={side} className="flex items-center justify-center">
            {(host) => (
              <Tooltip content={`Shown ${side}`} side={side} defaultOpen container={host}>
                <Button variant="secondary" size="sm">
                  {side}
                </Button>
              </Tooltip>
            )}
          </Open>
        ))}
      </div>
    </TooltipProvider>
  );
}

function ScheduleBody() {
  return (
    <div className="grid gap-3">
      <div>
        <h3 className="font-medium">Sync schedule</h3>
        <p className="text-muted-foreground">How often to check for new episodes.</p>
      </div>
      <Input aria-label="Interval in minutes" defaultValue="30" inputMode="numeric" />
      <div className="flex justify-end gap-2">
        <PopoverClose className="px-2 py-1 text-sm text-muted-foreground hover:text-foreground">Cancel</PopoverClose>
        <PopoverClose asChild>
          <Button size="sm">Save</Button>
        </PopoverClose>
      </div>
    </div>
  );
}

function Popovers() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="secondary">Schedule</Button>
        </PopoverTrigger>
        <PopoverContent aria-label="Sync schedule">
          <ScheduleBody />
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="secondary">With arrow</Button>
        </PopoverTrigger>
        <PopoverContent arrow side="top" aria-label="About">
          <p>Settings sync across every device signed in to this account.</p>
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="secondary" className="ml-auto">
            Collides at edge
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" aria-label="Edge">
          <p>Flips and shifts to stay inside the viewport, even at 360px wide.</p>
        </PopoverContent>
      </Popover>
    </div>
  );
}

function OpenPopover() {
  return (
    <Open className="relative min-h-80">
      {(host) => (
        <Popover defaultOpen>
          <PopoverTrigger asChild>
            <Button variant="secondary">Schedule</Button>
          </PopoverTrigger>
          <PopoverContent container={host} arrow side="bottom" aria-label="Sync schedule" onOpenAutoFocus={(e) => e.preventDefault()}>
            <ScheduleBody />
          </PopoverContent>
        </Popover>
      )}
    </Open>
  );
}

export default function TooltipPopoverDemoPage() {
  return (
    <>
      <Themed title="Tooltip: hover or focus"><Tooltips /></Themed>
      <Themed title="Tooltip: sides (forced open)"><TooltipSides /></Themed>
      <Themed title="Popover: triggers"><Popovers /></Themed>
      <Themed title="Popover: forced open"><OpenPopover /></Themed>
    </>
  );
}
