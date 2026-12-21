import { Button, Checkbox, RadioGroup, RadioItem } from "@reidmason/ui";
import { useState } from "react";
import { Themed } from "../themed";
export const title = "Checkbox & RadioGroup";

function CheckboxStates() {
  const [on, setOn] = useState<boolean | "indeterminate">(true);
  return (
    <div className="grid gap-4">
      <Checkbox label="Remember me" description="Stay signed in on this device for 30 days." checked={on} onCheckedChange={setOn} />
      <Checkbox label="Unchecked" />
      <Checkbox label="Indeterminate" checked="indeterminate" />
      <Checkbox label="Checked, disabled" disabled defaultChecked />
      <Checkbox label="Unchecked, disabled" disabled />
      <Checkbox label="Accept the terms" description="You must accept to continue." aria-invalid />
      <Checkbox label="Invalid and checked" aria-invalid defaultChecked />
      <Checkbox aria-label="Bare box" defaultChecked />
    </div>
  );
}

function SelectAll() {
  const libs = ["Anime", "Movies", "Documentaries"];
  const [picked, setPicked] = useState<string[]>(["Anime"]);
  const all = picked.length === libs.length ? true : picked.length === 0 ? false : "indeterminate";
  return (
    <div className="grid gap-3">
      <Checkbox label="Sync all libraries" checked={all} onCheckedChange={(v) => setPicked(v === true ? libs : [])} />
      <div className="grid gap-3 pl-8">
        {libs.map((lib) => (
          <Checkbox
            key={lib}
            label={lib}
            checked={picked.includes(lib)}
            onCheckedChange={(v) => setPicked((p) => (v === true ? [...p, lib] : p.filter((x) => x !== lib)))}
          />
        ))}
      </div>
    </div>
  );
}

function RadioStates() {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <RadioGroup aria-label="Search engine" defaultValue="duck">
        <RadioItem value="duck" label="DuckDuckGo" description="Private by default." />
        <RadioItem value="kagi" label="Kagi" />
        <RadioItem value="google" label="Google (disabled)" disabled />
      </RadioGroup>
      <RadioGroup aria-label="Billing" aria-invalid>
        <RadioItem value="monthly" label="Monthly" description="Choose a plan to continue." aria-invalid />
        <RadioItem value="yearly" label="Yearly" aria-invalid />
      </RadioGroup>
    </div>
  );
}

function CardRows() {
  const [value, setValue] = useState("system");
  return (
    <RadioGroup aria-label="Theme" value={value} onValueChange={setValue}>
      <RadioItem variant="card" value="light" label="Light" description="Bright surfaces for daytime." />
      <RadioItem variant="card" value="dark" label="Dark" description="Easier on the eyes at night." />
      <RadioItem variant="card" value="system" label="System" description="Follow your device setting." />
      <RadioItem variant="card" value="hc" label="High contrast" description="Not available yet." disabled />
    </RadioGroup>
  );
}

function CardInvalid() {
  return (
    <RadioGroup aria-label="Plan" defaultValue="team">
      <RadioItem variant="card" value="solo" label="Solo" description="One seat." aria-invalid />
      <RadioItem variant="card" value="team" label="Team" description="Plan needs an admin approval." aria-invalid />
    </RadioGroup>
  );
}

function FormDemo() {
  const [submitted, setSubmitted] = useState("");
  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(new URLSearchParams(new FormData(e.currentTarget) as unknown as Record<string, string>).toString());
      }}
    >
      <Checkbox label="Email me updates" name="updates" value="yes" />
      <RadioGroup aria-label="Frequency" name="frequency" defaultValue="weekly">
        <RadioItem value="daily" label="Daily" />
        <RadioItem value="weekly" label="Weekly" />
      </RadioGroup>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit">Submit</Button>
        <span className="font-mono text-xs text-muted-foreground">submitted: {submitted || "nothing"}</span>
      </div>
    </form>
  );
}

export default function CheckboxRadioDemo() {
  return (
    <>
      <Themed title="Checkbox: states"><CheckboxStates /></Themed>
      <Themed title="Checkbox: select all"><SelectAll /></Themed>
      <Themed title="RadioGroup: states"><RadioStates /></Themed>
      <Themed title="RadioGroup: card rows"><CardRows /></Themed>
      <Themed title="RadioGroup: card rows, invalid"><CardInvalid /></Themed>
      <Themed title="Native form"><FormDemo /></Themed>
    </>
  );
}
