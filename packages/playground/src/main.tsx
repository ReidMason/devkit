import { Button, HoldToDelete, Toggle } from "@reidmason/ui";
import { StrictMode, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

const variants = ["primary", "secondary", "tertiary", "destructive", "outline", "ghost", "link"] as const;
const sizes = ["sm", "md", "lg", "icon"] as const;

function Matrix() {
  return (
    <div className="grid gap-4">
      {variants.map((variant) => (
        <div key={variant} className="grid gap-1.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
          <span className="text-sm text-muted-foreground sm:w-24">{variant}</span>
          <div className="flex flex-wrap items-center gap-3">
            {sizes.map((size) => (
              <Button key={size} variant={variant} size={size} aria-label={size === "icon" ? "Add" : undefined}>
                {size === "icon" ? "+" : size}
              </Button>
            ))}
            <Button variant={variant} disabled>
              disabled
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}

const forcedFocus = "ring-2 ring-ring ring-offset-2 ring-offset-background";

const forcedHover: Record<(typeof variants)[number], string> = {
  primary: "!bg-primary/90",
  secondary: "!bg-secondary/80",
  tertiary: "!bg-tertiary/90",
  destructive: "!bg-destructive/90",
  outline: "!bg-accent !text-accent-foreground",
  ghost: "!bg-accent !text-accent-foreground",
  link: "underline",
};

const forcedPressed: Record<(typeof variants)[number], string> = {
  primary: "!bg-primary/80",
  secondary: "!bg-secondary/70",
  tertiary: "!bg-tertiary/80",
  destructive: "!bg-destructive/80",
  outline: "!bg-accent-foreground/15",
  ghost: "!bg-accent-foreground/15",
  link: "underline",
};

function StateMatrix() {
  const states = [
    { name: "hover", className: (v: (typeof variants)[number]) => forcedHover[v] },
    { name: "pressed", className: (v: (typeof variants)[number]) => forcedPressed[v] },
    { name: "focus", className: () => forcedFocus },
  ];
  return (
    <div className="grid gap-4">
      {variants.map((variant) => (
        <div key={variant} className="grid gap-1.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
          <span className="text-sm text-muted-foreground sm:w-24">{variant}</span>
          <div className="flex flex-wrap items-center gap-3">
            {states.map((state) => (
              <Button key={state.name} variant={variant} className={state.className(variant)}>
                {state.name}
              </Button>
            ))}
            <Button variant={variant} loading>
              loading
            </Button>
          </div>
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-6">
        <Toggle aria-label="Focused toggle" defaultChecked className={forcedFocus} />
        <HoldToDelete className={forcedFocus} onComplete={() => {}}>
          Hold to delete
        </HoldToDelete>
      </div>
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

function Themed({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className="grid gap-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="grid gap-4 lg:grid-cols-2">
        {[false, true].map((dark) => (
          <div key={String(dark)} className={`${dark ? "dark" : ""} ${className ?? ""} min-w-0 rounded-lg border border-border bg-background p-4 text-foreground sm:p-6`}>
            <p className="mb-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{dark ? "Dark" : "Light"}</p>
            {children}
          </div>
        ))}
      </div>
    </section>
  );
}

function App() {
  return (
    <div className="min-h-screen p-4 sm:p-8">
      <div className="mx-auto grid max-w-6xl gap-8">
        <h1 className="text-2xl font-bold">UI playground</h1>
        <Themed title="Default theme">
          <Matrix />
        </Themed>
        <Themed title="Hover, pressed, focus (forced) and loading">
          <StateMatrix />
        </Themed>
        <Themed title="Hold to delete">
          <div className="grid gap-4">
            <HoldDemo label="Hold to delete" />
            <HoldDemo tremor label="Hold to delete (tremor)" />
            <HoldSizes />
          </div>
        </Themed>
        <Themed title="Toggle">
          <ToggleDemo />
        </Themed>
        <Themed title="Native form">
          <FormDemo />
        </Themed>
        <Themed title="Custom theme (tokens overridden in app CSS)" className="custom-theme">
          <Matrix />
        </Themed>
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
