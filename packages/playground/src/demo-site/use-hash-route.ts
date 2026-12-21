import { useSyncExternalStore } from "react";
import { parseHash, type Route } from "./routes";

export function subscribeToHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export function useHashRoute(): Route {
  const hash = useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash,
  );
  return parseHash(hash);
}
