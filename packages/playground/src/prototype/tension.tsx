import { Badge, Button, Chip, ChipGroup, SidebarNav, SwapFade } from "@reidmason/ui";
import { useState, type CSSProperties } from "react";
import { deployTone, deploys, type Service } from "../demo-site/data";
import { useHashRoute } from "../demo-site/use-hash-route";
import { DarkToggle, headline, NavItems, NewDeploy, useFleet, type Fleet } from "./shared";

export function GooFilter() {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      {[["goo", 16], ["goo-sm", 5]].map(([id, blur]) => (
        <filter key={id} id={String(id)} colorInterpolationFilters="sRGB" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="b" />
          <feColorMatrix in="b" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 24 -10" />
        </filter>
      ))}
    </svg>
  );
}

const core = [[17, 42], [42, 50], [31, 27], [31, 71]] as const;
const reach = { healthy: 0, degraded: 8, down: 50 } as const;

function place(service: Service, index: number) {
  const [x, y] = core[index];
  if (service.status === "healthy") return { x, y };
  return { x: x + reach[service.status], y: service.status === "down" ? 46 : y - 3 };
}

export function FleetDrop({ fleet }: { fleet: Fleet }) {
  const [picked, setPicked] = useState("svc-notify");
  const service = fleet.services.find((s) => s.id === picked) ?? fleet.services[0];
  const vars = (s: Service, i: number) => {
    const p = place(s, i);
    return { "--x": `${p.x}%`, "--y": `${p.y}%`, "--i": i } as CSSProperties;
  };
  return (
    <section aria-label="Service health">
      <div className="fleet">
        <div className="fleet-goo" aria-hidden>
          {fleet.services.map((s, i) => <i key={s.id} data-status={s.status} data-busy={fleet.restarting === s.id || undefined} style={vars(s, i)} />)}
        </div>
        {fleet.services.map((s, i) => (
          <button key={s.id} type="button" className="fleet-label" data-status={s.status} aria-pressed={s.id === picked} aria-label={`${s.name}, ${s.status}`} style={vars(s, i)} onClick={() => setPicked(s.id)}>
            {s.name}
          </button>
        ))}
      </div>
      <SwapFade swapKey={service.id + service.status} className="flex min-h-10 flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <span className="font-medium">{service.name}</span>
        <span className="text-muted-foreground">{service.status}, {service.owner}, {service.region}</span>
        <span className="ml-auto">
          {service.status === "healthy"
            ? <Button variant="ghost" size="sm" onClick={fleet.breakAgain}>Replay incident</Button>
            : <Button size="sm" loading={fleet.restarting === service.id} onClick={() => fleet.restart(service)}>Restart</Button>}
        </span>
      </SwapFade>
    </section>
  );
}

function TensionDashboard() {
  const fleet = useFleet();
  const [state, setState] = useState<string | undefined>();
  return (
    <div className="grid gap-14">
      <header className="grid gap-2 text-center">
        <SwapFade swapKey={headline(fleet.services)}>
          <h1 className="text-4xl font-medium tracking-[-0.04em] text-balance sm:text-6xl">{headline(fleet.services)}</h1>
        </SwapFade>
        <p className="text-muted-foreground">Healthy services hold together. Failing ones break away.</p>
      </header>
      <FleetDrop fleet={fleet} />
      <section aria-label="Deploys" className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-medium tracking-tight">Deploys</h2>
          <ChipGroup type="single" aria-label="Filter by state" value={state} onValueChange={(v: string | undefined) => setState(v)}>
            <Chip value="succeeded">Succeeded</Chip><Chip value="running">Running</Chip><Chip value="failed">Failed</Chip>
          </ChipGroup>
        </div>
        <ul className="grid">
          {deploys.map((d) => {
            const hidden = state !== undefined && d.state !== state;
            return (
              <li key={d.id} className="collapse-row" data-hidden={hidden || undefined} inert={hidden}>
                <div>
                  <div className="deploy-pill">
                    <span className="font-medium">{d.service}</span>
                    <span className="font-mono text-xs text-muted-foreground">{d.version}</span>
                    <span className="hidden text-muted-foreground sm:inline">{d.author}, {d.at.slice(5)}</span>
                    <Badge variant={deployTone[d.state]} dot className="ml-auto">{d.state}</Badge>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

export function Tension() {
  const page = useHashRoute();
  const Page = page.path === "dashboard" ? TensionDashboard : page.component;
  return (
    <div className="min-h-screen bg-background">
      <GooFilter />
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 pt-4">
        <span className="text-base font-medium">Deckhand</span>
        <div className="flex items-center gap-4"><DarkToggle /><NewDeploy /></div>
      </div>
      <div className="sticky top-3 z-20 mx-auto mt-3 w-fit max-w-[calc(100vw-2rem)]">
        <SidebarNav aria-label="Main" className="dock md:flex-row md:items-center md:overflow-x-auto">
          <span aria-hidden className="dock-goo"><i className="lead" /><i className="tail" /></span>
          <NavItems className="md:w-auto" />
        </SidebarNav>
      </div>
      <main className="mx-auto max-w-4xl px-4 pt-12 pb-28">
        <SwapFade swapKey={page.path}><Page /></SwapFade>
      </main>
    </div>
  );
}
