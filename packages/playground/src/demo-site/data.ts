export type Service = { id: string; name: string; owner: string; status: "healthy" | "degraded" | "down"; region: string };

export type Deploy = { id: string; service: string; version: string; author: string; state: "succeeded" | "running" | "failed"; at: string };

export const services: Service[] = [
  { id: "svc-api", name: "api-gateway", owner: "platform", status: "healthy", region: "eu-west" },
  { id: "svc-billing", name: "billing", owner: "payments", status: "degraded", region: "us-east" },
  { id: "svc-search", name: "search-index", owner: "discovery", status: "healthy", region: "eu-west" },
  { id: "svc-notify", name: "notifier", owner: "growth", status: "down", region: "us-east" },
];

export const deploys: Deploy[] = [
  { id: "dep-1", service: "api-gateway", version: "v2.14.0", author: "Ada", state: "succeeded", at: "2026-12-20 09:12" },
  { id: "dep-2", service: "billing", version: "v1.8.3", author: "Linus", state: "running", at: "2026-12-20 09:40" },
  { id: "dep-3", service: "notifier", version: "v0.9.1", author: "Grace", state: "failed", at: "2026-12-19 17:05" },
];
