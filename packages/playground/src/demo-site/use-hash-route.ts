import { useSyncExternalStore } from "react";
import { parseHash, type RoutePath } from "./routes";

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export function useHashRoute(): RoutePath {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  return parseHash(hash);
}

export function useHashView(): "components" | "demo" {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  return hash.startsWith("#/") ? "demo" : "components";
}
