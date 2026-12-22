import { Button } from "@reidmason/ui";
import type { ComponentType } from "react";
import { defaultRoute, routeHash } from "./demo-site/routes";
import { useHashView } from "./demo-site/use-hash-view";
import { PrototypeSite } from "./prototype/prototype";
import { PrototypeSwitcher } from "./prototype/switcher";

type DemoModule = { default: ComponentType; title: string };

const demos = Object.entries(
  import.meta.glob<DemoModule>("./demos/*.tsx", { eager: true }),
)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([, mod]) => mod);

function Components() {
  return (
    <div className="mx-auto grid max-w-6xl gap-8 p-4 sm:p-8">
      <h1 className="text-2xl font-medium">UI playground</h1>
      {demos.map(({ default: Demo, title }) => (
        <Demo key={title} />
      ))}
    </div>
  );
}

export function App() {
  const view = useHashView();
  return (
    <div className="min-h-screen">
      <nav aria-label="View" className="playground-nav flex gap-2 border-b border-border p-2">
        <Button
          size="sm"
          variant={view === "components" ? "secondary" : "ghost"}
          aria-pressed={view === "components"}
          onClick={() => (window.location.hash = "")}
        >
          Components
        </Button>
        <Button
          size="sm"
          variant={view === "demo" ? "secondary" : "ghost"}
          aria-pressed={view === "demo"}
          onClick={() => (window.location.hash = routeHash(defaultRoute))}
        >
          Demo site
        </Button>
      </nav>
      {view === "demo" ? <PrototypeSite /> : <Components />}
      {import.meta.env.DEV && <PrototypeSwitcher />}
    </div>
  );
}
