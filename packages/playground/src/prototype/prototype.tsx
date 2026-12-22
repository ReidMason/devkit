import { Toaster, TooltipProvider } from "@reidmason/ui";
import { DemoSite } from "../demo-site/demo-site";
import { Calm, Fluid } from "./fluid";
import { Lumen } from "./lumen";
import { Sigil } from "./sigil";
import { Tension } from "./tension";
import { useVariant } from "./variant";

export function PrototypeSite() {
  const variant = useVariant();
  if (variant === "current") return <DemoSite />;
  const Site = { calm: Calm, refined: Calm, accent: Calm, joined: Calm, fluid: Fluid, lumen: Lumen, tension: Tension, sigil: Sigil }[variant];
  return <TooltipProvider><Site /><Toaster /></TooltipProvider>;
}
