import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@reidmason/ui";
import { useState } from "react";
import { Themed } from "../themed";
export const title = "Select";

const timezones = [
  "UTC",
  "Europe/London",
  "Europe/Berlin",
  "Europe/Athens",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney",
  "Pacific/Auckland",
  "America/Sao_Paulo",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
];

function Engines({ size, ...props }: { size?: "sm" | "md" | "lg" } & React.ComponentProps<typeof Select>) {
  return (
    <Select {...props}>
      <SelectTrigger size={size} aria-label="Search engine">
        <SelectValue placeholder="Search engine" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>General</SelectLabel>
          <SelectItem value="google">Google</SelectItem>
          <SelectItem value="duckduckgo">DuckDuckGo</SelectItem>
          <SelectItem value="kagi" disabled>
            Kagi (invite only)
          </SelectItem>
        </SelectGroup>
        <SelectSeparator />
        <SelectGroup>
          <SelectLabel>Code</SelectLabel>
          <SelectItem value="github">GitHub</SelectItem>
          <SelectItem value="mdn">MDN</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

function Sizes() {
  const [engine, setEngine] = useState("duckduckgo");
  return (
    <div className="grid max-w-xs gap-3">
      <Engines size="sm" value={engine} onValueChange={setEngine} />
      <Engines size="md" value={engine} onValueChange={setEngine} />
      <Engines size="lg" value={engine} onValueChange={setEngine} />
    </div>
  );
}

function States() {
  return (
    <div className="grid max-w-xs gap-3">
      <Engines />
      <Engines defaultValue="github" />
      <Engines defaultValue="google" disabled />
      <Select defaultValue="bing">
        <SelectTrigger aria-label="Invalid engine" aria-invalid>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="bing">Bing (not supported)</SelectItem>
          <SelectItem value="google">Google</SelectItem>
        </SelectContent>
      </Select>
      <Select defaultValue="x">
        <SelectTrigger aria-label="Long value" className="w-40">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="x">A very long option label that truncates</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}

function LongList() {
  return (
    <div className="max-w-xs">
      <Select defaultValue="Europe/London">
        <SelectTrigger aria-label="Timezone">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {timezones.map((tz) => (
            <SelectItem key={tz} value={tz}>
              {tz}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function FormDemo() {
  const [submitted, setSubmitted] = useState("");
  return (
    <form
      className="flex max-w-xs flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(new URLSearchParams(new FormData(e.currentTarget) as unknown as Record<string, string>).toString());
      }}
    >
      <Select name="engine" defaultValue="google">
        <SelectTrigger aria-label="Engine">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="google">Google</SelectItem>
          <SelectItem value="github">GitHub</SelectItem>
        </SelectContent>
      </Select>
      <button type="submit" className="self-start rounded-md border border-input px-3 py-1.5 text-sm">
        Submit
      </button>
      <span className="font-mono text-xs text-muted-foreground">submitted: {submitted || "nothing"}</span>
    </form>
  );
}

export default function SelectDemoPage() {
  return (
    <>
      <Themed title="Select: sizes"><Sizes /></Themed>
      <Themed title="Select: states"><States /></Themed>
      <Themed title="Select: long list"><LongList /></Themed>
      <Themed title="Select: native form"><FormDemo /></Themed>
    </>
  );
}
