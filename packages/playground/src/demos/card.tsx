import { Button, Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardRow, CardTitle, Toggle } from "@reidmason/ui";
import { Themed } from "../themed";
export const title = "Card";

const forcedFocus = "ring-2 ring-ring ring-offset-2 ring-offset-background";
const sizes = ["md", "sm"] as const;

function ServerCard({ variant, size, className }: { variant?: "default" | "muted"; size?: "sm" | "md"; className?: string }) {
  return (
    <Card variant={variant} size={size} className={className}>
      <CardHeader>
        <CardTitle>Living room Plex</CardTitle>
        <CardDescription>plex.home.lan:32400</CardDescription>
        <CardAction>
          <Toggle aria-label="Enabled" defaultChecked />
        </CardAction>
      </CardHeader>
      <CardContent>
        <p>Last synced 12 minutes ago. 1,284 titles matched, 3 need review.</p>
      </CardContent>
      <CardFooter>
        <Button size="sm" variant="outline">Sync now</Button>
        <Button size="sm" variant="ghost">Edit</Button>
      </CardFooter>
    </Card>
  );
}

function Variants() {
  return (
    <div className="grid gap-4">
      {sizes.map((size) => (
        <div key={size} className="grid gap-3">
          <span className="text-sm text-muted-foreground">size {size}</span>
          <ServerCard size={size} />
          <ServerCard variant="muted" size={size} />
        </div>
      ))}
    </div>
  );
}

function Dividers() {
  return (
    <Card>
      <CardHeader divided>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>Choose what lands in your inbox.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        <label className="flex items-center justify-between gap-3">
          Sync failures
          <Toggle defaultChecked />
        </label>
        <label className="flex items-center justify-between gap-3">
          Weekly summary
          <Toggle />
        </label>
      </CardContent>
      <CardFooter divided className="justify-end">
        <Button size="sm" variant="ghost">Cancel</Button>
        <Button size="sm">Save</Button>
      </CardFooter>
    </Card>
  );
}

function Interactive() {
  const items = [
    { name: "Anime library", note: "412 series", state: "default" },
    { name: "Movies", note: "872 titles", state: "hover" },
    { name: "Shows", note: "Pressed", state: "pressed" },
    { name: "Music", note: "Keyboard focus", state: "focus" },
  ] as const;
  const forced = { default: "", hover: "bg-accent", pressed: "bg-[color-mix(in_oklab,var(--accent-foreground)_5%,var(--accent))]", focus: forcedFocus };
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <Card key={item.name} asChild variant="interactive" className={forced[item.state]}>
          <a href="#card">
            <CardHeader>
              <CardTitle asChild><span>{item.name}</span></CardTitle>
              <CardDescription>{item.note}</CardDescription>
            </CardHeader>
          </a>
        </Card>
      ))}
    </div>
  );
}

function Selectable() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Card asChild variant="interactive">
        <button type="button" aria-pressed="false" className="text-left">
          <CardHeader>
            <CardTitle asChild><span>Hourly</span></CardTitle>
            <CardDescription>Checks every 60 minutes</CardDescription>
          </CardHeader>
        </button>
      </Card>
      <Card asChild variant="selected">
        <button type="button" aria-pressed="true" className="text-left">
          <CardHeader>
            <CardTitle asChild><span>Daily</span></CardTitle>
            <CardDescription>Checks at 03:00</CardDescription>
          </CardHeader>
        </button>
      </Card>
    </div>
  );
}

function DangerZone() {
  const actions = [
    { title: "Reset sync state", label: "Reset", note: "Forget all matches and start over." },
    { title: "Purge cache", label: "Purge", note: "Remove cached metadata." },
    { title: "Delete server", label: "Delete", note: "Remove this server and its history." },
  ];
  return (
    <Card variant="danger">
      {actions.map((a) => (
        <CardRow key={a.title}>
          <div className="grid gap-0.5">
            <span className="font-semibold">{a.title}</span>
            <span className="text-muted-foreground">{a.note}</span>
          </div>
          <Button size="sm" variant="destructive">{a.label}</Button>
        </CardRow>
      ))}
    </Card>
  );
}

export default function CardDemo() {
  return (
    <>
      <Themed title="Card: default and muted, md and sm"><Variants /></Themed>
      <Themed title="Card: section dividers"><Dividers /></Themed>
      <Themed title="Card: danger zone"><DangerZone /></Themed>
      <Themed title="Card: interactive (rest, hover, pressed, focus)"><Interactive /></Themed>
      <Themed title="Card: selectable"><Selectable /></Themed>
    </>
  );
}
