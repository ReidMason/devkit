import { Button, Toggle } from "@reidmason/ui";
import { useState } from "react";
import { Themed } from "../themed";
export const title = "Toggle";

function FormDemo() {
  const [submitted, setSubmitted] = useState("");
  return (
    <form
      className="flex flex-wrap items-center gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(new URLSearchParams(new FormData(e.currentTarget) as unknown as Record<string, string>).toString());
      }}
    >
      <Toggle aria-label="Notifications" name="notify" value="yes" />
      <Button variant="outline">Does not submit</Button>
      <Button type="submit">Submit</Button>
      <span className="font-mono text-xs text-muted-foreground">submitted: {submitted || "nothing"}</span>
    </form>
  );
}

function ToggleDemo() {
  const [on, setOn] = useState(true);
  return (
    <div className="flex flex-wrap items-center gap-6">
      <span className="inline-flex items-center gap-2">
        <Toggle aria-label="Primary" checked={on} onCheckedChange={setOn} />
        <span className="text-sm text-muted-foreground">{on ? "on" : "off"}</span>
      </span>
      <Toggle aria-label="Secondary on" color="secondary" defaultChecked />
      <Toggle aria-label="Secondary off" color="secondary" />
      <Toggle aria-label="Tertiary" color="tertiary" defaultChecked />
      <Toggle aria-label="Destructive" color="destructive" />
      <Toggle aria-label="Disabled" disabled defaultChecked />
    </div>
  );
}

function LabelDemo() {
  return (
    <div className="flex flex-col gap-4">
      <Toggle label="Email notifications" />
      <Toggle label="Weekly digest" description="A summary of activity, sent on Mondays." defaultChecked />
      <Toggle label="Disabled" description="Unavailable on this plan." disabled />
    </div>
  );
}

export default function ToggleDemoPage() {
  return (
    <>
      <Themed title="Toggle"><ToggleDemo /></Themed>
      <Themed title="Toggle: label and description"><LabelDemo /></Themed>
      <Themed title="Toggle: native form"><FormDemo /></Themed>
    </>
  );
}
