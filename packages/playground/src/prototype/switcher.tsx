import { useEffect, useLayoutEffect } from "react";
import { useHashView } from "../demo-site/use-hash-view";
import { setVariant, useVariant, variants, type VariantKey } from "./variant";
import "./prototype.css";
import "./fluid.css";
import "./calm.css";
import "./refined.css";
import "./accent.css";
import { LiquidFilters } from "./liquid-filters";

const calmBased: VariantKey[] = ["calm", "refined", "accent", "joined"];

export function PrototypeSwitcher() {
  const current = useVariant();
  const view = useHashView();
  const index = variants.findIndex((v) => v.key === current);

  useLayoutEffect(() => {
    const { dataset } = document.documentElement;
    if (current === "current") delete dataset.proto;
    else dataset.proto = calmBased.includes(current) ? "fluid" : current;
    const flag = (name: string, on: boolean, value = "") => { if (on) dataset[name] = value; else delete dataset[name]; };
    flag("level", calmBased.includes(current), "calm");
    flag("refined", ["refined", "accent", "joined"].includes(current));
    flag("accented", current === "accent");
    flag("joined", current === "joined");
  }, [current]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as Element).closest?.("input, textarea, [contenteditable], [role=slider], [role=radio], [role=tab], [role=menu], [role=dialog], [role=listbox], [role=combobox]")) return;
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const step = (by: number) => setVariant(variants[(index + by + variants.length) % variants.length].key);

  return (
    <>
    <LiquidFilters />
    <div className="proto-switcher" role="group" aria-label="Prototype variant">
      <button type="button" aria-label="Previous variant" onClick={() => step(-1)}>←</button>
      <span aria-live="polite">{variants[index].name}</span>
      <button type="button" aria-label="Next variant" onClick={() => step(1)}>→</button>
      {current !== "current" && <button type="button" className="proto-view" onClick={() => { window.location.hash = view === "demo" ? "" : "/dashboard"; }}>
        {view === "demo" ? "Components" : "Demo site"}
      </button>}
    </div>
    </>
  );
}
