import {
  Badge, Button, Card, CardContent, CardHeader, CardTitle, Checkbox, Chip, ChipGroup, ConfirmDialog, NavItem, Progress,
  RadioGroup, RadioItem, SegmentedControl, Sidebar, SidebarBrand, SidebarFooter, SidebarNav, SkeletonText, Slider, Spinner, StatusDot, SwapFade,
  Tabs, TabsContent, TabsList, TabsTrigger, toast, Toggle,
} from "@reidmason/ui";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { deployTone, deploys, serviceTone } from "../demo-site/data";
import { subscribeToHash, useHashRoute } from "../demo-site/use-hash-route";
import { DarkToggle, headline, NavItems, NewDeploy, useFleet, type Fleet } from "./shared";
import { RespondPanel } from "./respond";
import { useVariant } from "./variant";
import { FleetDrop, GooFilter } from "./tension";

const themes = [{ name: "Plum", hue: 325 }, { name: "Teal", hue: 200 }, { name: "Indigo", hue: 270 }, { name: "Moss", hue: 140 }];

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
      <CardContent className="grid gap-5 *:min-w-0">{children}</CardContent>
    </Card>
  );
}

function MotionPage() {
  const variant = useVariant();
  const refined = variant === "refined" || variant === "joined";
  const [hue, setHue] = useState("325");
  const [progress, setProgress] = useState(35);
  const [confirm, setConfirm] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--theme-hue", hue);
    return () => { root.style.removeProperty("--theme-hue"); };
  }, [hue]);
  return (
    <div className="grid gap-4 *:min-w-0 xl:grid-cols-2">
      <Panel title="Select">
        <Tabs defaultValue="activity">
          <TabsList aria-label="Example tabs">
            <TabsTrigger value="activity" count={12}>Activity</TabsTrigger><TabsTrigger value="deploys">Deploys</TabsTrigger><TabsTrigger value="alerts">Alerts</TabsTrigger><TabsTrigger value="owners">Owners</TabsTrigger>
          </TabsList>
          {["activity", "deploys", "alerts", "owners"].map((v) => <TabsContent key={v} value={v}><SwapFade swapKey={v} className="text-muted-foreground">Showing {v}.</SwapFade></TabsContent>)}
        </Tabs>
        <SegmentedControl aria-label="Range" defaultValue="day" className="justify-self-start" options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }, { value: "year", label: "Year" }]} />
        <ChipGroup type="multiple" aria-label="Regions" defaultValue={["eu"]}><Chip value="eu">Europe</Chip><Chip value="us">US</Chip><Chip value="ap">Asia Pacific</Chip></ChipGroup>
      </Panel>
      <Panel title="Toggle">
        <Toggle label="Deploy notifications" defaultChecked />
        <Toggle label="Pause all deploys" color="destructive" />
        <Checkbox label="Require approval" defaultChecked />
        <RadioGroup aria-label="Strategy" defaultValue="rolling" className="flex gap-6"><RadioItem value="rolling" label="Rolling" /><RadioItem value="blue" label="Blue/green" /></RadioGroup>
      </Panel>
      <Panel title="Slide">
        <Slider aria-label="Concurrent deploys" defaultValue={[40]} showValue />
        <Slider defaultValue={[20, 70]} thumbLabels={["Quiet from", "Quiet until"]} />
      </Panel>
      <Panel title="Wait">
        <Progress label="Uploading" showValue value={progress} />
        <Progress aria-label="Preparing" />
        <div className="flex flex-wrap items-center gap-4">
          <Button size="sm" variant="outline" onClick={() => setProgress((p) => (p >= 95 ? 10 : Math.min(p + 30, 100)))}>Advance</Button>
          <Spinner label="Loading" /><Spinner size="lg" label="Loading" />
          <Button size="sm" loading>Saving</Button>
        </div>
        <SkeletonText lines={2} />
      </Panel>
      <Panel title="Appear">
        <p className="text-muted-foreground">Dialogs fade in quietly. Toasts rise from the edge.</p>
        <div className="flex flex-wrap gap-2">
          <NewDeploy>Open dialog</NewDeploy>
          <Button variant="outline" onClick={() => setConfirm(true)}>Open confirmation</Button>
          <Button variant="outline" onClick={() => toast.success("Changes saved", { description: "Live for everyone now." })}>Show toast</Button>
          <Button variant="outline" onClick={() => toast.error("Deploy failed", { description: "notifier v0.9.1 did not finish.", action: { label: "Retry", onClick: () => toast.info("Retrying deploy") } })}>Show error</Button>
        </div>
        <ConfirmDialog open={confirm} onOpenChange={setConfirm} title="Restart notifier?" description="Requests will fail for a few seconds." confirmLabel="Restart" onConfirm={() => { toast.success("notifier restarted"); }} />
      </Panel>
      <Panel title="Custom theme">
        <p className="text-muted-foreground">Plum is the default. A project overrides one hue and everything follows.</p>
        <SegmentedControl aria-label="Theme" value={hue} onValueChange={setHue} className="justify-self-start" options={[{ value: String(themes[0].hue), label: themes[0].name }, { value: String(themes[1].hue), label: themes[1].name }, ...themes.slice(2).map((t) => ({ value: String(t.hue), label: t.name }))]} />
      </Panel>
      {refined && <Panel title="Respond"><RespondPanel /></Panel>}
    </div>
  );
}

function ServiceList({ fleet }: { fleet: Fleet }) {
  return (
    <section aria-label="Services" className="stagger grid gap-x-10 sm:grid-cols-2">
      {fleet.services.map((s) => (
        <div key={s.id} className="flex min-h-18 items-center gap-3 border-t border-border py-3 text-sm">
          <StatusDot variant={serviceTone[s.status]} aria-label={s.status} pulse={s.status === "down"} />
          <SwapFade swapKey={s.status} className="min-w-0 flex-1"><p className="font-medium">{s.name}</p><p className="text-muted-foreground">{s.status}, {s.region}</p></SwapFade>
          {s.status !== "healthy" && <Button size="sm" variant="outline" loading={fleet.restarting === s.id} onClick={() => fleet.restart(s)}>Restart</Button>}
        </div>
      ))}
    </section>
  );
}

function CalmDashboard() {
  return <FluidDashboard calm />;
}

function FluidDashboard({ calm = false }: { calm?: boolean }) {
  const fleet = useFleet();
  const list = (state?: string) => (
    <ul className="divide-y divide-border">
      {deploys.filter((d) => !state || d.state === state).map((d) => (
        <li key={d.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-4 text-sm">
          <span className="font-medium">{d.service}</span>
          <span className="font-mono text-xs text-muted-foreground">{d.version}</span>
          <span className="text-muted-foreground">{d.author}, {d.at.slice(5)}</span>
          <Badge variant={deployTone[d.state]} dot className="ml-auto">{d.state}</Badge>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="grid gap-10">
      <SwapFade swapKey={headline(fleet.services)}><p className="text-3xl font-medium tracking-[-0.035em] text-balance sm:text-4xl">{headline(fleet.services)}</p></SwapFade>
      {calm ? <ServiceList fleet={fleet} /> : <FleetDrop fleet={fleet} />}
      <Tabs defaultValue="all">
        <TabsList aria-label="Deploys"><TabsTrigger value="all" count={deploys.length}>All deploys</TabsTrigger><TabsTrigger value="running">Running</TabsTrigger><TabsTrigger value="failed">Failed</TabsTrigger></TabsList>
        <TabsContent value="all"><SwapFade swapKey="all">{list()}</SwapFade></TabsContent>
        <TabsContent value="running"><SwapFade swapKey="running">{list("running")}</SwapFade></TabsContent>
        <TabsContent value="failed"><SwapFade swapKey="failed">{list("failed")}</SwapFade></TabsContent>
      </Tabs>
    </div>
  );
}

export function Calm() {
  return <Fluid calm />;
}

export function Fluid({ calm = false }: { calm?: boolean }) {
  const page = useHashRoute();
  const motion = useSyncExternalStore(subscribeToHash, () => window.location.hash === "#/motion");
  const Page = motion ? MotionPage : page.path === "dashboard" ? (calm ? CalmDashboard : FluidDashboard) : page.component;
  const title = motion ? "Motion" : page.title;
  return (
    <div className="min-h-screen bg-background md:flex">
      <GooFilter />
      <Sidebar className="fluid-panel md:top-3 md:m-3 md:h-[calc(100vh-1.5rem)] md:border-0">
        {!calm && <span aria-hidden className="fluid-blobs"><i /><i /><i /></span>}
        <SidebarBrand>Deckhand</SidebarBrand>
        <SidebarNav aria-label="Main">
          <NavItem href="#/motion" active={motion}>Motion</NavItem>
          <NavItems inactive={motion} />
        </SidebarNav>
        <SidebarFooter className="md:border-t-0"><DarkToggle /></SidebarFooter>
      </Sidebar>
      <main className="mx-auto w-full max-w-5xl min-w-0 flex-1 px-4 pt-6 pb-28 sm:px-10">
        <header className="mb-8 flex min-h-10 items-center justify-between gap-4"><h1 className="text-xl font-medium tracking-tight">{title}</h1><NewDeploy /></header>
        <SwapFade swapKey={title}><Page /></SwapFade>
      </main>
    </div>
  );
}
