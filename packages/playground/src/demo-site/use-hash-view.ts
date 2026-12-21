import { useSyncExternalStore } from "react";
import { isRouteHash } from "./routes";
import { subscribeToHash } from "./use-hash-route";

export function useHashView(): "components" | "demo" {
  const hash = useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash,
  );
  return isRouteHash(hash) ? "demo" : "components";
}
