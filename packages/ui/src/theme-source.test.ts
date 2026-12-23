import { compile } from "@tailwindcss/node";
import { Scanner } from "@tailwindcss/oxide";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

let root: string;

beforeAll(() => {
  root = mkdtempSync(join("node_modules", ".consumer-"));
  const dist = join(root, "node_modules/@reidmason/ui/dist");
  mkdirSync(dist, { recursive: true });
  copyFileSync("src/theme.css", join(dist, "theme.css"));
  mkdirSync(join(root, "app"));
  writeFileSync(join(dist, "index.js"), 'export const cls = "inline-flex bg-primary h-10";');
});

afterAll(() => rmSync(root, { recursive: true, force: true }));

async function build(candidates: string[] = []) {
  const compiler = await compile('@import "tailwindcss";\n@import "../node_modules/@reidmason/ui/dist/theme.css";', {
    base: join(root, "app"),
    onDependency: () => {},
  });
  const scanner = new Scanner({ sources: compiler.sources.map(({ base, pattern, negated }) => ({ base, pattern, negated })) });
  return compiler.build([...scanner.scan(), ...candidates]);
}

const rule = (css: string, name: string) => new RegExp(`\\.${name} \\{([^}]*)\\}`).exec(css)?.[1] ?? "";

describe("theme.css as a consumer imports it", () => {
  it("generates classes from the package without an app-side @source", async () => {
    const output = await build();
    expect(output).toContain(".bg-primary");
    expect(output).toContain(".inline-flex");
    expect(output).toContain(".h-10");
  });

  it.each([
    ["ease-flow", "cubic-bezier(0.3, 0.85, 0.25, 1)"],
    ["ease-theme-change", "cubic-bezier(0.65, 0, 0.35, 1)"],
    ["transition-duration-press", "150ms"],
    ["transition-duration-stretch-lead", "200ms"],
    ["transition-duration-stretch-trail", "380ms"],
    ["transition-duration-toggle-lead", "220ms"],
    ["transition-duration-toggle-trail", "320ms"],
    ["transition-duration-toggle-fill", "300ms"],
    ["transition-duration-toast-in", "400ms"],
    ["transition-duration-toast-out", "200ms"],
    ["transition-delay-toast-content", "170ms"],
    ["transition-duration-overlay-in", "240ms"],
    ["transition-duration-overlay-out", "150ms"],
    ["transition-duration-reveal", "300ms"],
    ["transition-duration-reveal-fade", "220ms"],
    ["transition-duration-tick", "200ms"],
    ["transition-duration-droplet-turn", "1.7s"],
    ["transition-duration-droplet-pass", "2.2s"],
    ["transition-duration-theme-change", "620ms"],
    ["transition-duration-hue-change", "700ms"],
    ["transition-duration-shimmer", "1.6s"],
    ["transition-duration-hold-pop", "450ms"],
    ["transition-duration-hold-tremor", "70ms"],
    ["transition-delay-droplet-trail", "440ms"],
    ["ease-droplet-lead", "cubic-bezier(0.3, 0.5, 0.7, 0.5)"],
    ["ease-droplet-trail", "cubic-bezier(0.65, 0.1, 0.35, 0.9)"],
  ])("defines --%s for app CSS even when no class uses it", async (name, value) => {
    expect(await build()).toContain(`--${name}: ${value};`);
  });

  it("offers the motion tokens as utilities", async () => {
    const output = await build(["ease-flow", "duration-reveal", "delay-toast-content"]);
    expect(rule(output, "ease-flow")).toContain("var(--ease-flow)");
    expect(rule(output, "duration-reveal")).toContain("var(--transition-duration-reveal)");
    expect(rule(output, "delay-toast-content")).toContain("var(--transition-delay-toast-content)");
  });

  it("scales every corner size from --radius, 1rem by default", async () => {
    const output = await build(["rounded-sm", "rounded-md", "rounded-lg", "rounded-xl", "rounded-2xl", "rounded-3xl", "rounded-4xl"]);
    expect(output).toMatch(/--radius: 1rem;/);
    const px = Object.fromEntries(
      ["sm", "md", "lg", "xl", "2xl", "3xl", "4xl"].map((size) => {
        const value = /border-radius: ([^;]+);/.exec(rule(output, `rounded-${size}`))![1];
        expect(value).toContain("var(--radius)");
        const offset = /([+-]) (\d+)px/.exec(value);
        return [size, 16 + (offset ? Number(offset[1] + offset[2]) : 0)];
      }),
    );
    expect(px).toEqual({ sm: 12, md: 14, lg: 16, xl: 20, "2xl": 22, "3xl": 24, "4xl": 28 });
  });

  it("offers the lift shadow and the well and tint surfaces as utilities", async () => {
    const output = await build(["shadow-lift", "bg-well", "bg-tint"]);
    expect(rule(output, "shadow-lift")).toContain("var(--lift)");
    expect(rule(output, "bg-well")).toContain("var(--well)");
    expect(rule(output, "bg-tint")).toContain("var(--tint)");
  });
});
