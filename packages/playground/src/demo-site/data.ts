export const serviceStatuses = ["healthy", "degraded", "down"] as const;
export type ServiceStatus = (typeof serviceStatuses)[number];

export function isServiceStatus(value: unknown): value is ServiceStatus {
  return serviceStatuses.some((status) => status === value);
}

export type Service = {
  id: string;
  name: string;
  owner: string;
  status: ServiceStatus;
  region: string;
};

export type Deploy = {
  id: string;
  service: string;
  version: string;
  author: string;
  state: "succeeded" | "running" | "failed";
  at: string;
};

export const services: Service[] = [
  {
    id: "svc-api",
    name: "api-gateway",
    owner: "platform",
    status: "healthy",
    region: "eu-west",
  },
  {
    id: "svc-billing",
    name: "billing",
    owner: "payments",
    status: "degraded",
    region: "us-east",
  },
  {
    id: "svc-search",
    name: "search-index",
    owner: "discovery",
    status: "healthy",
    region: "eu-west",
  },
  {
    id: "svc-notify",
    name: "notifier",
    owner: "growth",
    status: "down",
    region: "us-east",
  },
];

export const deploys: Deploy[] = [
  {
    id: "dep-1",
    service: "api-gateway",
    version: "v2.14.0",
    author: "Ada",
    state: "succeeded",
    at: "2026-12-20 09:12",
  },
  {
    id: "dep-2",
    service: "billing",
    version: "v1.8.3",
    author: "Linus",
    state: "running",
    at: "2026-12-20 09:40",
  },
  {
    id: "dep-3",
    service: "notifier",
    version: "v0.9.1",
    author: "Grace",
    state: "failed",
    at: "2026-12-19 17:05",
  },
];

export const serviceTone = {
  healthy: "success",
  degraded: "warning",
  down: "destructive",
} as const;
export const deployTone = {
  succeeded: "success",
  running: "info",
  failed: "destructive",
} as const;

export type RecentChange = {
  title: string;
  kind: "updated" | "new";
  change: string;
};

export const recentChanges: RecentChange[] = [
  { title: "That Time I Got Reincarnated as a Slime Season 4", kind: "updated", change: "10 to 15" },
  { title: "My Dress-Up Darling Season 2", kind: "updated", change: "6 to 6" },
  { title: "Fool Night", kind: "updated", change: "3 to 7" },
  { title: "The Apothecary Diaries", kind: "new", change: "new to 24" },
  { title: "Reincarnated as a Sword", kind: "new", change: "new to 12" },
];

export const overview = {
  plexAccount: "SkippyTheSnake",
  serverUrl: "http://plex.internal:32400",
  lastSync: "21/12/2026, 00:36:05",
  nextSync: "22/12/2026, 00:00:00",
};
