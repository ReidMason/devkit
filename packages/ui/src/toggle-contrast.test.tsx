import { render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { Toggle } from "./toggle";

const css = readFileSync("src/theme.css", "utf8");

function tokens(selector: string): Record<string, string> {
  const open = css.indexOf("{", css.indexOf(`${selector} {`));
  const body = css.slice(open + 1, css.indexOf("}", open));
  return Object.fromEntries([...body.matchAll(/--([\w-]+): (oklch\([^;]+\));/g)].map((m) => [m[1], m[2]]));
}

function lightness(value: string, backdrop: number): number {
  const m = /oklch\(([\d.]+) [\d.]+ [\d.]+(?: \/ ([\d.]+)%)?\)/.exec(value);
  if (!m) throw new Error(`not an oklch colour: ${value}`);
  const alpha = m[2] === undefined ? 1 : Number(m[2]) / 100;
  return Number(m[1]) * alpha + backdrop * (1 - alpha);
}

const minGap = 0.25;

describe.each([
  ["light", { ...tokens(":root") }],
  ["dark", { ...tokens(":root"), ...tokens(".dark") }],
])("secondary toggle in %s mode", (_mode, theme) => {
  const page = lightness(theme.background, 0);
  const off = lightness(theme.input, page);

  it("has an on track that stands apart from the off track and the thumb", () => {
    render(<Toggle aria-label="t" color="secondary" defaultChecked />);
    const token = /data-\[state=checked\]:bg-([\w-]+)/.exec(screen.getByRole("switch").className)?.[1];
    const on = lightness(theme[token!], page);
    expect(Math.abs(on - off)).toBeGreaterThanOrEqual(minGap);
    expect(Math.abs(on - lightness(theme.thumb, page))).toBeGreaterThanOrEqual(minGap);
  });
});
