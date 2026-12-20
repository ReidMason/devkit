import { Button, Field, Input, SearchInput, Textarea } from "@reidmason/ui";
import { useState } from "react";
import { Themed } from "../themed";
export const title = "Input";

const SearchIcon = (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
    <circle cx="7" cy="7" r="4.5" />
    <path d="m10.5 10.5 3 3" strokeLinecap="round" />
  </svg>
);

function Sizes() {
  return (
    <div className="grid max-w-sm gap-3">
      <Input size="sm" aria-label="Small" placeholder="Small, 32px" />
      <Input aria-label="Medium" placeholder="Medium, 40px" />
      <Input size="lg" aria-label="Large" placeholder="Large, 48px" />
    </div>
  );
}

function States() {
  return (
    <div className="grid max-w-sm gap-3">
      <Input aria-label="Empty" placeholder="Placeholder" />
      <Input aria-label="Filled" defaultValue="192.168.1.20" />
      <Input aria-label="Focused" defaultValue="Focused" className="ring-2 ring-ring ring-offset-2 ring-offset-background" />
      <Input aria-label="Invalid" invalid defaultValue="not-a-host" />
      <Input aria-label="Disabled" disabled defaultValue="Disabled" />
      <Input aria-label="Read only" readOnly defaultValue="Read only" />
    </div>
  );
}

function Adornments() {
  const [shown, setShown] = useState(false);
  return (
    <div className="grid max-w-sm gap-3">
      <Input aria-label="Search" leading={SearchIcon} placeholder="Search bundles" />
      <Input aria-label="Opacity" trailing="%" defaultValue="80" inputMode="numeric" />
      <Input aria-label="Width" leading="W" trailing="px" defaultValue="320" size="sm" />
      <Input
        aria-label="Token"
        type={shown ? "text" : "password"}
        defaultValue="s3cret-token"
        size="lg"
        trailing={
          <Button size="sm" variant="ghost" className="-mr-2 h-8" onClick={() => setShown(!shown)}>
            {shown ? "Hide" : "Show"}
          </Button>
        }
      />
      <Input aria-label="Invalid adorned" invalid trailing="%" defaultValue="180" />
      <Input aria-label="Disabled adorned" disabled leading={SearchIcon} defaultValue="Disabled" />
    </div>
  );
}

function Searches() {
  const [query, setQuery] = useState("plex");
  return (
    <div className="grid max-w-sm gap-3">
      <SearchInput aria-label="Search" placeholder="Search bundles" value={query} onChange={(e) => setQuery(e.target.value)} />
      <SearchInput size="sm" aria-label="Small search" defaultValue="Small" />
      <SearchInput size="lg" aria-label="Large search" placeholder="Large, empty" />
      <SearchInput aria-label="Disabled search" disabled defaultValue="Disabled" />
    </div>
  );
}

function Textareas() {
  return (
    <div className="grid max-w-sm gap-3">
      <Textarea aria-label="Notes" placeholder="Fixed rows, resizable" />
      <Textarea aria-label="Auto" autoGrow defaultValue={"Grows as you type.\nTry adding more lines."} />
      <Textarea aria-label="Invalid" invalid defaultValue="Too short" />
      <Textarea aria-label="Disabled" disabled defaultValue="Disabled" />
      <Textarea aria-label="Read only" readOnly defaultValue="Read only" />
    </div>
  );
}

function Fields() {
  const [name, setName] = useState("");
  const error = name.length > 0 && name.length < 3 ? "Use at least 3 characters" : undefined;
  return (
    <form className="grid max-w-sm gap-4" onSubmit={(e) => e.preventDefault()}>
      <Field label="Bundle name" hint="Shown in the sidebar" required error={error}>
        <Input name="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Deploy scripts" />
      </Field>
      <Field label="Port" error="Must be between 1 and 65535">
        <Input name="port" defaultValue="99999" trailing="TCP" />
      </Field>
      <Field label="Description" hint="Optional">
        <Textarea name="description" autoGrow />
      </Field>
      <Field label="Locked" disabled hint="Managed by your admin">
        <Input defaultValue="read-only value" />
      </Field>
      <Button type="submit">Save</Button>
    </form>
  );
}

export default function InputDemo() {
  return (
    <>
      <Themed title="Input: sizes"><Sizes /></Themed>
      <Themed title="Input: states"><States /></Themed>
      <Themed title="Input: adornments"><Adornments /></Themed>
      <Themed title="SearchInput"><Searches /></Themed>
      <Themed title="Textarea"><Textareas /></Themed>
      <Themed title="Field"><Fields /></Themed>
    </>
  );
}
