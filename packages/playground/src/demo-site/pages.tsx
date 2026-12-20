import { Dashboard } from "./dashboard";
import { ListPage } from "./list-page";
import type { RoutePath } from "./routes";
import { SettingsPage } from "./settings-page";
import { StatesPage } from "./states-page";

type Page = { title: string; description: string; render: () => React.ReactNode };

export const pages: Record<RoutePath, Page> = {
  dashboard: {
    title: "Dashboard",
    description: "Deploys and service health at a glance.",
    render: () => <Dashboard />,
  },
  settings: {
    title: "Settings",
    description: "Workspace preferences.",
    render: () => <SettingsPage />,
  },
  list: {
    title: "Services",
    description: "Browse and manage services.",
    render: () => <ListPage />,
  },
  states: {
    title: "States",
    description: "Empty, loading and error states.",
    render: () => <StatesPage />,
  },
};
