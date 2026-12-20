import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@reidmason/ui";
import { useState } from "react";
import { Themed } from "../themed";
export const title = "Accordion";

const icon = (d: string) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const folderIcon = icon("M2.75 5.5A1.5 1.5 0 0 1 4.25 4h3.5l1.75 2h6.25a1.5 1.5 0 0 1 1.5 1.5v6.5a1.5 1.5 0 0 1-1.5 1.5H4.25a1.5 1.5 0 0 1-1.5-1.5v-8.5Z");
const clockIcon = icon("M10 5.5V10l3 1.75M17.25 10a7.25 7.25 0 1 1-14.5 0 7.25 7.25 0 0 1 14.5 0Z");
const bellIcon = icon("M5 8a5 5 0 0 1 10 0c0 4.5 1.75 5.5 1.75 5.5H3.25S5 12.5 5 8ZM8.25 16.5h3.5");

function Sections({ type, defaultValue }: { type: "single" | "multiple"; defaultValue?: string | string[] }) {
  const props = type === "single" ? { type, collapsible: true, defaultValue: defaultValue as string } : { type, defaultValue: defaultValue as string[] };
  return (
    <Accordion {...props}>
      <AccordionItem value="library">
        <AccordionTrigger icon={folderIcon} summary="/mnt/anime">Library paths</AccordionTrigger>
        <AccordionContent>Where the sync looks for finished episodes. Changes apply on the next run.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="schedule">
        <AccordionTrigger icon={clockIcon} summary="Every 6 hours">Schedule</AccordionTrigger>
        <AccordionContent>Runs are skipped while a previous sync is still in progress.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="notify">
        <AccordionTrigger icon={bellIcon}>Notifications</AccordionTrigger>
        <AccordionContent>Send a message when a sync fails or finds unmatched titles.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="backups" disabled>
        <AccordionTrigger summary="Unavailable">Backups</AccordionTrigger>
        <AccordionContent>Not reachable.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

function PlainFaq() {
  return (
    <Accordion type="single" collapsible defaultValue="a">
      <AccordionItem value="a">
        <AccordionTrigger>Why was my episode skipped?</AccordionTrigger>
        <AccordionContent>The title matched more than one entry, so the sync left it for you to pick.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="b">
        <AccordionTrigger>A very long question that should truncate gracefully instead of pushing the chevron off the narrow screen</AccordionTrigger>
        <AccordionContent>Long labels truncate; the full text stays available to assistive tech.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

function ForcedFocus() {
  return (
    <Accordion type="single" collapsible>
      <AccordionItem value="a">
        <AccordionTrigger className="ring-2 ring-ring ring-inset">Focused trigger</AccordionTrigger>
        <AccordionContent>Content</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

function Standalone() {
  const [open, setOpen] = useState(false);
  return (
    <div className="grid gap-4">
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger summary={open ? "Shown" : "Hidden"}>Advanced options</CollapsibleTrigger>
        <CollapsibleContent>Retry limit, request timeout and the user agent sent to the metadata provider.</CollapsibleContent>
      </Collapsible>
      <Collapsible defaultOpen>
        <CollapsibleTrigger icon={clockIcon}>Open by default</CollapsibleTrigger>
        <CollapsibleContent>Uncontrolled, starts expanded.</CollapsibleContent>
      </Collapsible>
      <Collapsible disabled>
        <CollapsibleTrigger>Disabled</CollapsibleTrigger>
        <CollapsibleContent>Hidden</CollapsibleContent>
      </Collapsible>
    </div>
  );
}

export default function AccordionDemo() {
  return (
    <div className="grid gap-8">
      <Themed title="Single (collapsible), icon and summary">
        <Sections type="single" defaultValue="library" />
      </Themed>
      <Themed title="Multiple">
        <Sections type="multiple" defaultValue={["library", "schedule"]} />
      </Themed>
      <Themed title="Plain, long label">
        <PlainFaq />
      </Themed>
      <Themed title="Focus">
        <ForcedFocus />
      </Themed>
      <Themed title="Collapsible">
        <Standalone />
      </Themed>
    </div>
  );
}
