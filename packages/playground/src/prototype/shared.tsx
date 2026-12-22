import {
  Button, Dialog, DialogBody, DialogClose, DialogCloseButton, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger, Field, NavItem, Select, SelectContent, SelectItem, SelectTrigger,
  SelectValue, toast, Toggle,
} from "@reidmason/ui";
import { useState, type ReactNode } from "react";
import { services as seed, type Service } from "../demo-site/data";
import { routeHash, routes } from "../demo-site/routes";
import { useHashRoute } from "../demo-site/use-hash-route";
import { withViewTransition } from "./variant";

export function useFleet() {
  const [services, setServices] = useState<Service[]>(seed);
  const [restarting, setRestarting] = useState<string | null>(null);
  const setStatus = (id: string, status: Service["status"]) =>
    setServices((all) => all.map((s) => (s.id === id ? { ...s, status } : s)));
  const restart = (service: Service) => {
    setRestarting(service.id);
    window.setTimeout(() => {
      setStatus(service.id, "healthy");
      setRestarting(null);
      toast.success(`${service.name} restarted`, { description: "Responding normally." });
    }, 1100);
  };
  return { services, restarting, restart, breakAgain: () => setServices(seed) };
}
export type Fleet = ReturnType<typeof useFleet>;

export function headline(services: Service[]) {
  const down = services.filter((s) => s.status === "down");
  const degraded = services.filter((s) => s.status === "degraded");
  if (down.length) return `${down.map((s) => s.name).join(", ")} is down`;
  if (degraded.length) return `${degraded.map((s) => s.name).join(", ")} is running slow`;
  return "Everything is running";
}

export function NavItems({ className, inactive = false }: { className?: string; inactive?: boolean }) {
  const page = useHashRoute();
  return routes.map((route) => (
    <NavItem key={route.path} href={routeHash(route.path)} active={!inactive && route.path === page.path} className={className}>
      {route.title}
    </NavItem>
  ));
}

export function DarkToggle() {
  const root = document.documentElement;
  const [dark, setDark] = useState(root.classList.contains("dark"));
  return (
    <label className="flex items-center gap-2 text-sm">
      Dark
      <Toggle
        aria-label="Dark mode"
        checked={dark}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          root.style.setProperty("--reveal-x", `${r.x + r.width / 2}px`);
          root.style.setProperty("--reveal-y", `${r.y + r.height / 2}px`);
        }}
        onCheckedChange={(next) => {
          root.dataset.reveal = "";
          withViewTransition(() => {
            root.classList.toggle("dark", next);
            setDark(next);
          });
          window.setTimeout(() => delete root.dataset.reveal, 700);
        }}
      />
    </label>
  );
}

export function NewDeploy({ children = "New deploy" }: { children?: ReactNode }) {
  return (
    <Dialog>
      <DialogTrigger asChild><Button>{children}</Button></DialogTrigger>
      <DialogContent size="sm">
        <DialogCloseButton />
        <DialogHeader>
          <DialogTitle>New deploy</DialogTitle>
          <DialogDescription>Ships the latest build to one service.</DialogDescription>
        </DialogHeader>
        <DialogBody className="grid gap-4">
          <Field label="Service">
            <Select defaultValue="billing">
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {seed.map((s) => <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
          <Toggle label="Roll back on failure" description="Returns to the last healthy version." defaultChecked />
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose>
          <DialogClose asChild>
            <Button onClick={() => toast.success("Deploy started", { description: "Usually takes about two minutes." })}>Start deploy</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
