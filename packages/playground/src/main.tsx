import { Button, HoldToDelete, Toggle } from "@reidmason/ui";
import { StrictMode, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

const variants = ["primary", "secondary", "tertiary", "destructive", "outline", "ghost", "link"] as const;
const sizes = ["sm", "md", "lg", "icon"] as const;

function Matrix() {
  return (
    <div className="grid gap-3">
      {variants.map((variant) => (
        <div key={variant} className="flex flex-wrap items-center gap-3">
          <span className="w-24 text-sm text-muted-foreground">{variant}</span>
          {sizes.map((size) => (
            <Button key={size} variant={variant} size={size} aria-label={size === "icon" ? "Add" : undefined}>
              {size === "icon" ? "+" : size}
            </Button>
          ))}
          <Button variant={variant} disabled>
            disabled
          </Button>
        </div>
      ))}
    </div>
  );
}

function StateDemo() {
  const [loading, setLoading] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3">
      {variants.map((variant) => (
        <Button key={variant} variant={variant}>
          press {variant}
        </Button>
      ))}
      {variants.map((variant) => (
        <Button key={`l-${variant}`} variant={variant} loading>
          loading {variant}
        </Button>
      ))}
      <Button loading={loading} onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 1500); }}>
        Click to load
      </Button>
    </div>
  );
}

const forcedFocus = "ring-2 ring-ring ring-offset-2 ring-offset-background";

function FocusMatrix() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      {variants.map((variant) => (
        <Button key={variant} variant={variant} className={forcedFocus}>
          {variant}
        </Button>
      ))}
      <Toggle aria-label="Focused toggle" defaultChecked className={forcedFocus} />
      <HoldToDelete className={forcedFocus} onComplete={() => {}}>
        Hold to delete
      </HoldToDelete>
    </div>
  );
}

function HoldDemo({ tremor, label }: { tremor?: boolean; label: string }) {
  const [deleted, setDeleted] = useState(0);
  return (
    <div className="flex items-center gap-4">
      <HoldToDelete key={deleted} tremor={tremor} onComplete={() => setTimeout(() => setDeleted(deleted + 1), 400)}>
        {label}
      </HoldToDelete>
      <span className="text-sm text-muted-foreground">deleted {deleted} times</span>
    </div>
  );
}

function HoldSizes() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      {(["sm", "md", "lg"] as const).map((size) => (
        <HoldToDelete key={size} size={size} onComplete={() => {}}>
          Hold ({size})
        </HoldToDelete>
      ))}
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
        setSubmitted(new URLSearchParams(new FormData(e.currentTarget) as unknown as Record<string, string>).toString());
      }}
    >
      <Toggle aria-label="Notifications" name="notify" value="yes" />
      <Button variant="outline">Does not submit</Button>
      <Button type="submit">Submit</Button>
      <span className="text-sm text-muted-foreground">submitted: {submitted || "nothing"}</span>
    </form>
  );
}

function ToggleDemo() {
  const [on, setOn] = useState(true);
  return (
    <div className="flex flex-wrap items-center gap-6">
      <Toggle aria-label="Primary" checked={on} onCheckedChange={setOn} />
      <Toggle aria-label="Secondary on" color="secondary" defaultChecked />
      <Toggle aria-label="Secondary off" color="secondary" />
      <Toggle aria-label="Tertiary" color="tertiary" defaultChecked />
      <Toggle aria-label="Destructive" color="destructive" />
      <Toggle aria-label="Disabled" disabled defaultChecked />
      <span className="text-sm text-muted-foreground">{on ? "on" : "off"}</span>
    </div>
  );
}

function Section({ title, className, children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <section className={`rounded-lg border border-border bg-background p-6 text-foreground ${className ?? ""}`}>
      <h2 className="mb-4 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function App() {
  const [dark, setDark] = useState(false);
  return (
    <div className={`${dark ? "dark" : ""} min-h-screen bg-background p-8 text-foreground`}>
      <div className="mx-auto grid max-w-4xl gap-6">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">UI playground</h1>
          <Button variant="outline" onClick={() => setDark(!dark)}>
            {dark ? "Light" : "Dark"} mode
          </Button>
        </header>
        <Section title="Default theme">
          <Matrix />
        </Section>
        <Section title="Hold to delete">
          <div className="grid gap-4">
            <HoldDemo label="Hold to delete" />
            <HoldDemo tremor label="Hold to delete (tremor)" />
            <HoldSizes />
          </div>
        </Section>
        <Section title="Pressed and loading">
          <StateDemo />
        </Section>
        <Section title="Toggle">
          <ToggleDemo />
        </Section>
        <Section title="Native form">
          <FormDemo />
        </Section>
        <Section title="Focus ring (forced)">
          <FocusMatrix />
        </Section>
        <Section title="Custom theme (tokens overridden in app CSS)" className="custom-theme">
          <Matrix />
        </Section>
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
