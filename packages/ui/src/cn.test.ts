import { cn } from "./cn";
import { declarations } from "./test-theme";

const durations = Object.keys(declarations("@theme static"))
  .filter((name) => name.startsWith("transition-duration-"))
  .map((name) => name.replace("transition-", ""));

describe("cn", () => {
  it.each(durations)("lets %s and a built-in duration replace each other", (duration) => {
    expect(cn(duration, "duration-150")).toBe("duration-150");
    expect(cn("duration-200", duration)).toBe(duration);
  });

  it.each([
    ["ease-flow", "ease-linear"],
    ["ease-theme-change", "ease-linear"],
    ["ease-flow", "ease-[cubic-bezier(0,0,1,1)]"],
    ["shadow-lift", "shadow-none"],
    ["shadow-overlay", "shadow-none"],
    ["shadow-lift", "shadow-[0_1px_2px_black]"],
  ])("lets %s and %s replace each other", (themed, builtIn) => {
    expect(cn(themed, builtIn)).toBe(builtIn);
    expect(cn(builtIn, themed)).toBe(themed);
  });

  it("only replaces a themed duration under the same modifier", () => {
    expect(cn("motion-safe:duration-reveal", "motion-safe:duration-0")).toBe("motion-safe:duration-0");
    expect(cn("motion-safe:duration-reveal", "duration-0")).toBe("motion-safe:duration-reveal duration-0");
  });

  it("keeps a shadow colour alongside shadow-lift", () => {
    expect(cn("shadow-lift", "shadow-primary")).toBe("shadow-lift shadow-primary");
  });
});
