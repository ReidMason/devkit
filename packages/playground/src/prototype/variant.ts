import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";

export const variants = [
  { key: "current", name: "Current" },
  { key: "calm", name: "Calm: 5/10" },
  { key: "refined", name: "Refined" },
  { key: "accent", name: "Refined + accent" },
  { key: "joined", name: "Joined" },
  { key: "fluid", name: "Fluid: 7/10" },
  { key: "lumen", name: "Lumen: one shared light" },
  { key: "tension", name: "Tension: liquid state" },
  { key: "sigil", name: "Sigil: seeded identity" },
] as const;
export type VariantKey = (typeof variants)[number]["key"];

const event = "prototype-variant";

function read(): VariantKey {
  const param = new URLSearchParams(window.location.search).get("variant");
  return variants.find((v) => v.key === param)?.key ?? "current";
}

function subscribe(onChange: () => void) {
  window.addEventListener(event, onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener(event, onChange);
    window.removeEventListener("popstate", onChange);
  };
}

export const useVariant = () => useSyncExternalStore(subscribe, read);

export const reducedMotion = () =>
  typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function withViewTransition(update: () => void) {
  if (!document.startViewTransition || reducedMotion()) return update();
  document.startViewTransition(() => flushSync(update));
}

export function setVariant(key: VariantKey) {
  const url = new URL(window.location.href);
  if (key === "current") url.searchParams.delete("variant");
  else url.searchParams.set("variant", key);
  withViewTransition(() => {
    window.history.pushState(null, "", url);
    window.dispatchEvent(new Event(event));
  });
}
