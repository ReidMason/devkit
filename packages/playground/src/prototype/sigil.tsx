import { Badge, Button, Field, Input, SwapFade, Tabs, TabsList, TabsTrigger } from "@reidmason/ui";
import { useLayoutEffect, useState } from "react";
import { deployTone, deploys, serviceTone } from "../demo-site/data";
import { routeHash, routes } from "../demo-site/routes";
import { useHashRoute } from "../demo-site/use-hash-route";
import { Contour, seedHue } from "./contour";
import { DarkToggle, headline, NewDeploy, useFleet } from "./shared";

const roughness = { healthy: 0, degraded: 0.05, down: 0.12 } as const;

function SigilDashboard() {
  const fleet = useFleet();
  return (
    <div className="grid gap-12">
      <SwapFade swapKey={headline(fleet.services)}>
        <h1 className="text-3xl font-medium tracking-[-0.035em] text-balance sm:text-4xl">{headline(fleet.services)}</h1>
      </SwapFade>
      <section aria-label="Services" className="grid gap-x-8 sm:grid-cols-2">
        {fleet.services.map((s) => (
          <div key={s.id} className="flex items-center gap-4 border-t border-border py-4">
            <Contour seed={s.name} rough={roughness[s.status]} size={56} rings={6} className={`size-14 shrink-0 sigil-${serviceTone[s.status]}`} />
            <div className="min-w-0 flex-1 text-sm">
              <p className="font-medium">{s.name}</p>
              <p className="text-muted-foreground">{s.status}, {s.region}</p>
            </div>
            {s.status !== "healthy" && <Button size="sm" variant="outline" loading={fleet.restarting === s.id} onClick={() => fleet.restart(s)}>Restart</Button>}
          </div>
        ))}
      </section>
      <section aria-label="Deploys">
        <h2 className="mb-5 text-xl font-medium tracking-tight">Deploys</h2>
        <ol className="sigil-timeline">
          {deploys.map((d) => (
            <li key={d.id}>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-medium">{d.service}</span>
                <span className="font-mono text-xs text-muted-foreground">{d.version}</span>
                <Badge variant={deployTone[d.state]} dot size="sm">{d.state}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{d.author}, {d.at}</p>
            </li>
          ))}
        </ol>
        {fleet.services.every((s) => s.status !== "down") && <Button variant="ghost" size="sm" onClick={fleet.breakAgain}>Replay incident</Button>}
      </section>
    </div>
  );
}

export function Sigil() {
  const page = useHashRoute();
  const Page = page.path === "dashboard" ? SigilDashboard : page.component;
  const [name, setName] = useState("Deckhand");
  const seed = name.trim() || "Untitled";
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--seed-hue", String(seedHue(seed)));
    return () => { root.style.removeProperty("--seed-hue"); };
  }, [seed]);
  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[minmax(20rem,5fr)_8fr]">
      <aside className="sigil-panel">
        <Contour seed={seed} live rings={26} size={640} className="sigil-art" />
        <div className="relative flex h-full flex-col justify-between gap-40">
          <SwapFade swapKey={seed} className="text-4xl font-medium tracking-[-0.04em] break-words sm:text-5xl">{seed}</SwapFade>
          <div className="sigil-seed">
            <Field label="App name" hint="The name sets the colour and the artwork.">
              <Input value={name} maxLength={24} onChange={(e) => setName(e.target.value)} />
            </Field>
          </div>
        </div>
      </aside>
      <main className="min-w-0 px-4 pt-4 pb-28 sm:px-10">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-3">
          <Tabs value={page.path} onValueChange={(path) => { window.location.hash = routeHash(path as typeof page.path); }} className="min-w-0">
            <TabsList aria-label="Main" className="border-b-0">
              {routes.map((r) => <TabsTrigger key={r.path} value={r.path} className="px-3">{r.title}</TabsTrigger>)}
            </TabsList>
          </Tabs>
          <div className="flex items-center gap-4"><DarkToggle /><NewDeploy /></div>
        </div>
        <SwapFade swapKey={page.path}><Page /></SwapFade>
      </main>
    </div>
  );
}
