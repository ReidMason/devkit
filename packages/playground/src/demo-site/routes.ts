export const routes = [
  { path: "dashboard", label: "Dashboard" },
  { path: "settings", label: "Settings" },
  { path: "list", label: "Services" },
  { path: "states", label: "States" },
] as const;

export type RoutePath = (typeof routes)[number]["path"];

export function parseHash(hash: string): RoutePath {
  const path = hash.replace(/^#\/?/, "");
  return routes.find((route) => route.path === path)?.path ?? "dashboard";
}
