import { readFileSync } from "node:fs";

const css = readFileSync("src/theme.css", "utf8");

const pairNames = ["primary", "secondary", "tertiary", "destructive", "success", "warning", "info", "popover", "muted", "accent"];
const colorTokens = [
  "background",
  "foreground",
  "border",
  "input",
  "ring",
  "thumb",
  "field",
  ...pairNames.flatMap((name) => [name, `${name}-foreground`]),
];

function block(selector: string): string {
  const start = css.indexOf(`${selector} {`);
  if (start === -1) throw new Error(`theme.css has no "${selector}" block`);
  const open = css.indexOf("{", start);
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    if (css[i] === "{") depth++;
    else if (css[i] === "}" && --depth === 0) return css.slice(open + 1, i);
  }
  throw new Error(`theme.css block "${selector}" is not closed`);
}

describe("theme", () => {
  const root = block(":root");
  const dark = block(".dark");
  const inline = block("@theme inline");

  it.each(colorTokens)("defines --%s as an oklch colour with a dark override", (token) => {
    expect(root).toMatch(new RegExp(`--${token}: oklch\\(`));
    expect(dark).toMatch(new RegExp(`--${token}: oklch\\(`));
  });

  it.each(colorTokens)("exposes --%s to Tailwind as a colour", (token) => {
    expect(inline).toContain(`--color-${token}: var(--${token});`);
  });

  it("makes the dark: variant follow the .dark class", () => {
    expect(css).toContain("@custom-variant dark (&:is(.dark *));");
  });

  it("keeps the dark focus ring on the dark primary", () => {
    const value = (body: string, token: string) => new RegExp(`--${token}: (oklch\\([^;]+\\));`).exec(body)![1];
    expect(value(dark, "ring")).toBe(value(dark, "primary"));
  });

  it("defines the radius token", () => {
    expect(root).toMatch(/--radius: [\d.]+rem;/);
    expect(inline).toContain("--radius-md:");
  });
});
