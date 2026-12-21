import { Dashboard } from "./dashboard";
import { ListPage } from "./list-page";
import { OverviewPage } from "./overview-page";
import { SettingsPage } from "./settings-page";
import { StatesPage } from "./states-page";

export const routes = [
  {
    path: "dashboard",
    title: "Dashboard",
    description: "Deploys and service health at a glance.",
    component: Dashboard,
  },
  {
    path: "settings",
    title: "Settings",
    description: "Workspace preferences.",
    component: SettingsPage,
  },
  {
    path: "list",
    title: "Services",
    description: "Browse and manage services.",
    component: ListPage,
  },
  {
    path: "overview",
    title: "Overview",
    description: "Where your watch history comes from.",
    component: OverviewPage,
  },
  {
    path: "states",
    title: "States",
    description: "Empty, loading and error states.",
    component: StatesPage,
  },
] as const;

export type RoutePath = (typeof routes)[number]["path"];
export type Route = (typeof routes)[number];

const hashPrefix = "#/";

export const defaultRoute: RoutePath = routes[0].path;

export function routeHash(path: RoutePath) {
  return `${hashPrefix}${path}`;
}

export function isRouteHash(hash: string) {
  return hash.startsWith(hashPrefix);
}

export function parseHash(hash: string): Route {
  const path = hash.replace(/^#\/?/, "");
  return routes.find((route) => route.path === path) ?? routes[0];
}
