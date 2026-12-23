import { readFileSync } from "node:fs";
import { block, declarations, resolveTheme } from "./test-theme";

const css = readFileSync("src/theme.css", "utf8");

const pairNames = ["primary", "secondary", "destructive", "success", "warning", "info", "card", "popover", "muted", "accent"];
const colorTokens = [
  "background",
  "foreground",
  "well",
  "tint",
  "border",
  "input",
  "ring",
  "thumb",
  "field",
  ...pairNames.flatMap((name) => [name, `${name}-foreground`]),
];

const statusTokens = ["destructive", "success", "warning", "info"].flatMap((name) => [name, `${name}-foreground`]);

describe("theme", () => {
  const inline = block("@theme inline");

  it.each(colorTokens)("defines --%s as an oklch colour with a dark override", (token) => {
    expect(declarations(":root")[token]).toMatch(/^oklch\(/);
    expect(declarations(".dark")[token]).toMatch(/^oklch\(/);
  });

  it.each(colorTokens)("exposes --%s to Tailwind as a colour", (token) => {
    expect(inline).toContain(`--color-${token}: var(--${token});`);
  });

  it("makes the dark: variant follow the .dark class", () => {
    expect(css).toContain("@custom-variant dark (&:is(.dark *));");
  });

  it("keeps the dark focus ring on the dark primary", () => {
    const { ring, primary } = resolveTheme("dark");
    expect(ring).toBe(primary);
  });
});

describe("one hue theming", () => {
  const parts = (value: string) => /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)/.exec(value)!.slice(1).map(Number);

  it("is plum by default, with the design doc's colours", () => {
    const light = resolveTheme("light");
    expect(parts(light.primary)).toEqual([0.36, 0.125, 325]);
    expect(parts(light.background)).toEqual([0.955, 0.009, 325]);
    expect(parts(light["muted-foreground"])).toEqual([0.47, 0.022, 325]);
    expect(parts(light.tint)).toEqual([0.865, 0.06, 325]);
    const dark = resolveTheme("dark");
    expect(parts(dark.primary)).toEqual([0.82, 0.105, 325]);
    expect(parts(dark.background)).toEqual([0.15, 0.01, 325]);
    expect(parts(dark.popover)).toEqual([0.28, 0.018, 325]);
    expect(parts(dark.accent)).toEqual([0.325, 0.025, 325]);
    expect(parts(dark["muted-foreground"])).toEqual([0.73, 0.02, 325]);
    expect(parts(dark.tint)).toEqual([0.35, 0.055, 325]);
  });

  it.each(["light", "dark"] as const)("moves primary and the neutrals with --theme-hue in %s mode", (mode) => {
    const theme = resolveTheme(mode, { "theme-hue": "200" });
    const themed = ["primary", "ring", "background", "foreground", "card-foreground", "popover-foreground", "secondary", "muted", "muted-foreground", "accent", "well", "tint"];
    if (mode === "light") themed.push("secondary-foreground", "accent-foreground", "border", "input");
    else themed.push("card", "popover", "field");
    for (const token of themed) expect(parts(theme[token])[2], token).toBe(200);
  });

  it.each(["light", "dark"] as const)("softens every themed colour in proportion with --theme-chroma in %s mode", (mode) => {
    const full = resolveTheme(mode);
    const half = resolveTheme(mode, { "theme-chroma": "0.0625" });
    for (const token of ["primary", "background", "foreground", "muted-foreground", "tint"]) {
      expect(parts(half[token])[1], token).toBeCloseTo(parts(full[token])[1] / 2, 4);
    }
  });

  it.each(["light", "dark"] as const)("keeps status colours fixed in %s mode", (mode) => {
    const plum = resolveTheme(mode);
    const other = resolveTheme(mode, { "theme-hue": "150", "theme-chroma": "0.05" });
    for (const token of statusTokens) expect(other[token], token).toBe(plum[token]);
  });
});

describe("theme in a page", () => {
  const styles: HTMLStyleElement[] = [];
  const addStyle = (text: string) => {
    const style = document.createElement("style");
    style.textContent = text;
    document.head.append(style);
    styles.push(style);
  };
  const token = (el: Element, name: string) => getComputedStyle(el).getPropertyValue(`--${name}`).trim();

  beforeEach(() => addStyle(`:root {${block(":root")}} .dark {${block(".dark")}}`));

  afterEach(() => {
    styles.splice(0).forEach((style) => style.remove());
    document.body.replaceChildren();
  });

  it("gives a dark section in a light page the dark theme at the app's hue", () => {
    addStyle(":root { --theme-hue: 200; }");
    document.body.innerHTML = '<div class="dark"><p></p></div><p id="light"></p>';
    const nested = document.querySelector(".dark p")!;
    expect(token(nested, "theme-hue")).toBe("200");
    for (const name of [...colorTokens, "lift"]) expect(token(nested, name), name).toBe(token(document.querySelector(".dark")!, name));
    expect(token(nested, "background")).not.toBe(token(document.querySelector("#light")!, "background"));
  });

  it("lets an app override one token and keeps the rest", () => {
    const before = token(document.documentElement, "background");
    addStyle(":root { --primary: oklch(0.6 0.2 30); }");
    expect(token(document.documentElement, "primary")).toBe("oklch(0.6 0.2 30)");
    expect(token(document.documentElement, "background")).toBe(before);
  });
});
