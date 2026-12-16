import { readFileSync } from "node:fs";

const css = readFileSync("src/theme.css", "utf8");

const pairs = ["primary", "secondary", "tertiary", "destructive", "success", "warning", "muted", "accent"];
const colorTokens = [
  "background",
  "foreground",
  "border",
  "input",
  "ring",
  ...pairs.flatMap((name) => [name, `${name}-foreground`]),
];

function block(selector: string): string {
  const start = css.indexOf(`${selector} {`);
  if (start === -1) return "";
  return css.slice(start, css.indexOf("}", start));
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

  it("defines the radius token", () => {
    expect(root).toMatch(/--radius: [\d.]+rem;/);
    expect(inline).toContain("--radius-md:");
  });
});
