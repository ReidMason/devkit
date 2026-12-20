import { render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { Button } from "./button";

const css = readFileSync("src/theme.css", "utf8");

function tokens(selector: string): Record<string, string> {
  const open = css.indexOf("{", css.indexOf(`${selector} {`));
  const body = css.slice(open + 1, css.indexOf("}", open));
  return Object.fromEntries([...body.matchAll(/--([\w-]+): (oklch\([^;]+\));/g)].map((m) => [m[1], m[2]]));
}

function parse(value: string) {
  const m = /oklch\(([\d.]+) ([\d.]+) [\d.]+(?: \/ ([\d.]+)%)?\)/.exec(value);
  if (!m) throw new Error(`not an oklch colour: ${value}`);
  return { lightness: Number(m[1]), chroma: Number(m[2]), alpha: m[3] === undefined ? 1 : Number(m[3]) / 100 };
}

function over(lightness: number, alpha: number, backdrop: number): number {
  return lightness * alpha + backdrop * (1 - alpha);
}

describe.each([
  ["light", { ...tokens(":root") }],
  ["dark", { ...tokens(":root"), ...tokens(".dark") }],
])("buttons in %s mode", (_mode, theme) => {
  const page = parse(theme.background).lightness;

  it("gives secondary a border that stands apart from the page", () => {
    render(<Button variant="secondary">Go</Button>);
    const match = /\bborder-([\w-]+)(?:\/(\d+))?/.exec(screen.getByRole("button").className);
    expect(match).not.toBeNull();
    const colour = parse(theme[match![1]]);
    const alpha = colour.alpha * (match![2] === undefined ? 1 : Number(match![2]) / 100);
    expect(Math.abs(over(colour.lightness, alpha, page) - page)).toBeGreaterThanOrEqual(0.15);
  });

  it("keeps destructive quieter than primary", () => {
    expect(parse(theme.destructive).chroma).toBeLessThanOrEqual(0.22);
  });
});
