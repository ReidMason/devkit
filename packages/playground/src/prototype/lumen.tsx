import {
  Avatar, AvatarGroup, Badge, Button, Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle, Progress,
  SegmentedControl, Sidebar, SidebarBrand, SidebarFooter, SidebarNav, StatusDot, SwapFade, Table, TableBody, TableCell,
  TableHead, TableHeader, TableRow,
} from "@reidmason/ui";
import { useEffect, useState } from "react";
import { deployTone, deploys, serviceTone } from "../demo-site/data";
import { useHashRoute } from "../demo-site/use-hash-route";
import { DarkToggle, headline, NavItems, NewDeploy, useFleet } from "./shared";
import { reducedMotion } from "./variant";

const litSelector = "[data-slot=card], [data-slot=list-frame], [data-slot=table-container], [data-slot=dialog-content], [data-slot=sidebar], .lit";

function useSharedLight() {
  useEffect(() => {
    const target = { x: window.innerWidth * 0.42, y: 40 };
    const light = { ...target };
    const still = reducedMotion();
    let frame = 0;
    const paint = () => {
      frame = 0;
      light.x += (target.x - light.x) * 0.14;
      light.y += (target.y - light.y) * 0.14;
      const lit = [...document.querySelectorAll<HTMLElement>(litSelector)];
      const boxes = lit.map((el) => el.getBoundingClientRect());
      lit.forEach((el, i) => {
        const box = boxes[i];
        el.style.setProperty("--lx", `${(light.x - box.x).toFixed(1)}px`);
        el.style.setProperty("--ly", `${(light.y - box.y).toFixed(1)}px`);
      });
      if (Math.abs(target.x - light.x) + Math.abs(target.y - light.y) > 0.5) schedule();
    };
    const schedule = () => { frame ||= requestAnimationFrame(paint); };
    const move = (e: PointerEvent) => {
      if (still) return;
      target.x = e.clientX;
      target.y = e.clientY;
      schedule();
    };
    schedule();
    const added = new MutationObserver(schedule);
    added.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true, capture: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      added.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", schedule, { capture: true });
      window.removeEventListener("resize", schedule);
    };
  }, []);
}

function LumenDashboard() {
  const fleet = useFleet();
  const [range, setRange] = useState("24h");
  const urgent = fleet.services.find((s) => s.status === "down") ?? fleet.services.find((s) => s.status === "degraded");
  const rows = range === "24h" ? deploys.slice(0, 2) : deploys;
  return (
    <div className="stagger grid gap-4 *:min-w-0 lg:grid-cols-6">
      <Card className="lumen-hero lg:col-span-4">
        <CardContent className="flex h-full flex-col justify-between gap-12">
          <SwapFade swapKey={headline(fleet.services)}>
            <p className="max-w-lg text-4xl leading-[1.08] font-medium tracking-[-0.035em] text-balance sm:text-5xl">{headline(fleet.services)}</p>
            <p className="mt-3 text-base text-muted-foreground">
              {urgent ? `Owned by ${urgent.owner} in ${urgent.region}. The other ${fleet.services.length - 1} services are unaffected.` : `All ${fleet.services.length} services are healthy.`}
            </p>
          </SwapFade>
          <div className="flex flex-wrap gap-2">
            {urgent
              ? <Button loading={fleet.restarting === urgent.id} onClick={() => fleet.restart(urgent)}>Restart {urgent.name}</Button>
              : <Button variant="outline" onClick={fleet.breakAgain}>Replay incident</Button>}
            <Button variant="ghost">View runbook</Button>
          </div>
        </CardContent>
      </Card>
      <Card className="lg:col-span-2">
        <CardHeader><CardTitle>Services</CardTitle></CardHeader>
        <CardContent>
          <ul className="grid gap-4">
            {fleet.services.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2.5 font-medium">
                  <StatusDot variant={serviceTone[s.status]} aria-label={s.status} pulse={s.status === "down"} />{s.name}
                </span>
                <span className="text-muted-foreground">{s.region}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
      <Card className="lg:col-span-2">
        <CardHeader><CardTitle>Deploy budget</CardTitle><CardDescription>Resets on Monday.</CardDescription></CardHeader>
        <CardContent className="mt-auto grid gap-4">
          <span className="text-5xl font-medium tracking-[-0.04em] tabular-nums">62%</span>
          <Progress aria-label="Weekly budget" value={62} />
          <div className="flex items-center justify-between text-muted-foreground">
            On call
            <AvatarGroup size="sm"><Avatar name="Grace Hopper" /><Avatar name="Ada Lovelace" /><Avatar name="Alan Turing" /></AvatarGroup>
          </div>
        </CardContent>
      </Card>
      <Card className="lg:col-span-4">
        <CardHeader>
          <CardTitle>Recent deploys</CardTitle>
          <CardAction>
            <SegmentedControl aria-label="Time range" size="sm" value={range} onValueChange={setRange} options={[{ value: "24h", label: "24h" }, { value: "7d", label: "7d" }]} />
          </CardAction>
        </CardHeader>
        <CardContent>
          <SwapFade swapKey={range}>
            <Table aria-label="Recent deploys">
              <TableHeader><TableRow><TableHead>Service</TableHead><TableHead>Version</TableHead><TableHead>State</TableHead><TableHead numeric>When</TableHead></TableRow></TableHeader>
              <TableBody>
                {rows.map((d) => (
                  <TableRow key={d.id}>
                    <TableCell className="font-medium">{d.service}</TableCell>
                    <TableCell className="font-mono text-xs">{d.version}</TableCell>
                    <TableCell><Badge variant={deployTone[d.state]} dot>{d.state}</Badge></TableCell>
                    <TableCell numeric>{d.at.slice(5)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </SwapFade>
        </CardContent>
      </Card>
    </div>
  );
}

export function Lumen() {
  useSharedLight();
  const page = useHashRoute();
  const Page = page.path === "dashboard" ? LumenDashboard : page.component;
  return (
    <div className="lumen-stage min-h-screen md:flex md:gap-4 md:p-4">
      <Sidebar className="md:top-4 md:h-[calc(100vh-2rem)] md:w-52 md:rounded-(--tile) md:border">
        <SidebarBrand>Deckhand</SidebarBrand>
        <SidebarNav aria-label="Main"><NavItems /></SidebarNav>
        <SidebarFooter className="md:border-t-0"><DarkToggle /></SidebarFooter>
      </Sidebar>
      <main className="min-w-0 flex-1 p-4 pb-24 md:p-0 md:pb-24">
        <header className="mb-4 flex min-h-14 items-center justify-between gap-4 md:px-2">
          <h1 className="text-xl font-medium tracking-tight">{page.title}</h1>
          <NewDeploy />
        </header>
        <SwapFade swapKey={page.path}><Page /></SwapFade>
      </main>
    </div>
  );
}
