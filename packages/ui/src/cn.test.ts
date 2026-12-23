import { cn } from "./cn";
import { declarations } from "./test-theme";

const themed = (block: string, prefix: string, utility = prefix) =>
  Object.keys(declarations(block))
    .filter((name) => name.startsWith(prefix))
    .map((name) => name.replace(prefix, utility));

const durations = themed("@theme static", "transition-duration-", "duration-");
const delays = themed("@theme static", "transition-delay-", "delay-");
const eases = themed("@theme static", "ease-");
const shadows = themed("@theme inline", "shadow-");

describe("cn", () => {
  it.each(durations)("lets %s and a built-in duration replace each other", (duration) => {
    expect(cn(duration, "duration-150")).toBe("duration-150");
    expect(cn("duration-200", duration)).toBe(duration);
  });

  it.each(delays)("lets %s and a built-in delay replace each other", (delay) => {
    expect(cn(delay, "delay-0")).toBe("delay-0");
    expect(cn("delay-[calc(1s/4)]", delay)).toBe(delay);
  });

  it.each(eases)("lets %s and a built-in curve replace each other", (ease) => {
    for (const other of ["ease-linear", "ease-[cubic-bezier(0,0,1,1)]"]) {
      expect(cn(ease, other)).toBe(other);
      expect(cn(other, ease)).toBe(ease);
    }
  });

  it.each(shadows)("lets %s and a built-in shadow replace each other", (shadow) => {
    for (const other of ["shadow-none", "shadow-[0_1px_2px_black]"]) {
      expect(cn(shadow, other)).toBe(other);
      expect(cn(other, shadow)).toBe(shadow);
    }
  });

  it.each(["overflow-visible", "overflow-x-hidden"])("lets %s replace scroll-fade-x", (overflow) => {
    expect(cn("scroll-fade-x", overflow)).toBe(overflow);
    expect(cn("max-md:scroll-fade-x", `max-md:${overflow}`)).toBe(`max-md:${overflow}`);
  });

  it("lets scroll-fade-x replace a sideways overflow only", () => {
    expect(cn("overflow-x-hidden", "scroll-fade-x")).toBe("scroll-fade-x");
    expect(cn("overflow-y-hidden", "scroll-fade-x")).toBe("overflow-y-hidden scroll-fade-x");
    expect(cn("scroll-fade-x", "overflow-y-hidden")).toBe("scroll-fade-x overflow-y-hidden");
  });

  it("only replaces a themed duration under the same modifier", () => {
    expect(cn("motion-safe:duration-reveal", "motion-safe:duration-0")).toBe("motion-safe:duration-0");
    expect(cn("motion-safe:duration-reveal", "duration-0")).toBe("motion-safe:duration-reveal duration-0");
  });

  it("keeps a shadow colour alongside shadow-lift", () => {
    expect(cn("shadow-lift", "shadow-primary")).toBe("shadow-lift shadow-primary");
  });
});
