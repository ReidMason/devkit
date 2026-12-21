import { Chip, ChipGroup } from "@reidmason/ui";
import { useState } from "react";
import { Themed } from "../themed";
export const title = "Chip";

// ChipGroup renders role="group", so always pass an aria-label (or aria-labelledby) to name it.

function SingleChip() {
  const [pressed, setPressed] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Chip pressed={pressed} onPressedChange={setPressed}>New to list</Chip>
      <Chip defaultPressed>Pressed</Chip>
      <Chip disabled>Disabled</Chip>
      <Chip disabled defaultPressed>Disabled pressed</Chip>
    </div>
  );
}

function MultiGroup() {
  const [value, setValue] = useState<string[]>(["new"]);
  return (
    <div className="space-y-2">
      <ChipGroup type="multiple" aria-label="Sync filters" value={value} onValueChange={setValue}>
        <Chip value="new">New to list</Chip>
        <Chip value="watching">Becomes watching</Chip>
        <Chip value="completed">Completed</Chip>
        <Chip value="skipped" disabled>Skipped</Chip>
      </ChipGroup>
      <p className="font-mono text-xs text-muted-foreground">selected: {value.join(", ") || "none"}</p>
    </div>
  );
}

function SingleGroup() {
  return (
    <ChipGroup type="single" aria-label="Status" defaultValue="all">
      <Chip value="all">All</Chip>
      <Chip value="new">New to list</Chip>
      <Chip value="watching">Becomes watching</Chip>
    </ChipGroup>
  );
}

export default function ChipDemoPage() {
  return (
    <>
      <Themed title="Chip"><SingleChip /></Themed>
      <Themed title="Chip group: multi-select"><MultiGroup /></Themed>
      <Themed title="Chip group: single-select"><SingleGroup /></Themed>
    </>
  );
}
