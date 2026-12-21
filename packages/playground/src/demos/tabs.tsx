import { SegmentedControl, Tabs, TabsContent, TabsList, TabsTrigger } from "@reidmason/ui";
import { useState } from "react";
import { Themed } from "../themed";
export const title = "Tabs";

const views = [
  { value: "list", label: "List" },
  { value: "grid", label: "Grid" },
  { value: "board", label: "Board" },
] as const;

function SectionTabs({ mode }: { mode?: "manual" }) {
  return (
    <Tabs defaultValue="queue" activationMode={mode}>
      <TabsList aria-label="Sync sections">
        <TabsTrigger value="queue" count={12}>Queue</TabsTrigger>
        <TabsTrigger value="history">History</TabsTrigger>
        <TabsTrigger value="failures" count={3}>Failures</TabsTrigger>
        <TabsTrigger value="settings" disabled>Settings</TabsTrigger>
      </TabsList>
      <TabsContent value="queue" className="text-sm text-muted-foreground">12 episodes waiting for the next sync run.</TabsContent>
      <TabsContent value="history" className="text-sm text-muted-foreground">Last sync finished 4 minutes ago.</TabsContent>
      <TabsContent value="failures" className="text-sm text-muted-foreground">3 titles could not be matched.</TabsContent>
    </Tabs>
  );
}

function OverflowTabs() {
  const names = ["General", "Appearance", "Notifications", "Integrations", "Library paths", "Schedules", "Backups", "Advanced"];
  return (
    <div className="max-w-xs">
      <Tabs defaultValue="General">
        <TabsList aria-label="Settings sections">
          {names.map((n) => (
            <TabsTrigger key={n} value={n}>{n}</TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="General" className="text-sm text-muted-foreground">The list scrolls sideways on narrow screens.</TabsContent>
      </Tabs>
    </div>
  );
}

function SegmentedDemo() {
  const [view, setView] = useState("grid");
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center gap-4">
        <SegmentedControl aria-label="View" options={views} value={view} onValueChange={setView} />
        <span className="text-sm text-muted-foreground">view: {view}</span>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <SegmentedControl aria-label="Small" size="sm" options={views} defaultValue="list" />
        <SegmentedControl aria-label="Medium" size="md" options={views} defaultValue="list" />
        <SegmentedControl aria-label="Large" size="lg" options={views} defaultValue="list" />
      </div>
      <SegmentedControl
        aria-label="Range"
        fullWidth
        options={[
          { value: "day", label: "Day" },
          { value: "week", label: "Week" },
          { value: "month", label: "Month" },
          { value: "year", label: "Year" },
          { value: "all", label: "All time" },
        ]}
        defaultValue="week"
      />
      <div className="flex flex-wrap items-center gap-4">
        <SegmentedControl
          aria-label="One option disabled"
          options={[
            { value: "a", label: "Auto" },
            { value: "b", label: "Light" },
            { value: "c", label: "Dark", disabled: true },
          ]}
          defaultValue="a"
        />
        <SegmentedControl aria-label="Disabled" disabled options={views} defaultValue="list" />
      </div>
    </div>
  );
}

function FormDemo() {
  const [submitted, setSubmitted] = useState("");
  return (
    <form
      className="flex flex-wrap items-center gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(String(new FormData(e.currentTarget).get("theme")));
      }}
    >
      <SegmentedControl
        aria-label="Theme"
        name="theme"
        options={[
          { value: "auto", label: "Auto" },
          { value: "light", label: "Light" },
          { value: "dark", label: "Dark" },
        ]}
        defaultValue="auto"
      />
      <button type="submit" className="text-sm underline">Submit</button>
      <span className="font-mono text-xs text-muted-foreground">submitted: {submitted || "nothing"}</span>
    </form>
  );
}

export default function TabsDemoPage() {
  return (
    <>
      <Themed title="Tabs: automatic activation, count badges, disabled"><SectionTabs /></Themed>
      <Themed title="Tabs: manual activation (arrows move focus, Enter or Space selects)"><SectionTabs mode="manual" /></Themed>
      <Themed title="Tabs: horizontal overflow"><OverflowTabs /></Themed>
      <Themed title="SegmentedControl: sizes, full width, disabled"><SegmentedDemo /></Themed>
      <Themed title="SegmentedControl: native form"><FormDemo /></Themed>
    </>
  );
}
