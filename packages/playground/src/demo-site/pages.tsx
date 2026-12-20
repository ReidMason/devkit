import { services } from "./data";
import type { RoutePath } from "./routes";
import { StatesPage } from "./states-page";

type Page = { title: string; description: string; render: () => React.ReactNode };

function Placeholder({ text }: { text: string }) {
  return <p className="text-sm text-muted-foreground">{text}</p>;
}

export const pages: Record<RoutePath, Page> = {
  dashboard: {
    title: "Dashboard",
    description: "Deploys and service health at a glance.",
    render: () => <Placeholder text={`${services.length} services tracked.`} />,
  },
  settings: {
    title: "Settings",
    description: "Workspace preferences.",
    render: () => <Placeholder text="Settings placeholder." />,
  },
  list: {
    title: "Services",
    description: "Browse and manage services.",
    render: () => <Placeholder text="List and detail placeholder." />,
  },
  states: {
    title: "States",
    description: "Empty, loading and error states.",
    render: () => <StatesPage />,
  },
};
