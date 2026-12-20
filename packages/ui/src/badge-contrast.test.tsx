import { render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { Badge } from "./badge";

type Lab = [number, number, number];
type Rgb = [number, number, number];

const css = readFileSync("src/theme.css", "utf8");

function tokens(selector: string): Record<string, string> {
  const open = css.indexOf("{", css.indexOf(`${selector} {`));
  const body = css.slice(open + 1, css.indexOf("}", open));
  return Object.fromEntries([...body.matchAll(/--([\w-]+): (oklch\([^;]+\));/g)].map((m) => [m[1], m[2]]));
}

const encode = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const decode = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const clamp = (c: number) => Math.min(1, Math.max(0, c));

function parse(value: string): { lab: Lab; alpha: number } {
  const m = /oklch\(([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+)%)?\)/.exec(value);
  if (!m) throw new Error(`not an oklch colour: ${value}`);
  const h = (Number(m[3]) * Math.PI) / 180;
  const c = Number(m[2]);
  return { lab: [Number(m[1]), c * Math.cos(h), c * Math.sin(h)], alpha: m[4] === undefined ? 1 : Number(m[4]) / 100 };
}

function toRgb([l, a, b]: Lab): Rgb {
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ].map((v) => encode(clamp(v))) as Rgb;
}

const blend = (top: Rgb, alpha: number, under: Rgb): Rgb => top.map((v, i) => v * alpha + under[i] * (1 - alpha)) as Rgb;

function luminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map(decode);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

type Theme = Record<string, string>;

function resolve(theme: Theme, expr: string, under: Rgb): Rgb {
  const mix = /^\[color-mix\(in_oklab,var\(--([\w-]+)\)_(\d+)%,var\(--([\w-]+)\)\)\]$/.exec(expr);
  if (mix) {
    const [a, b] = [parse(theme[mix[1]]).lab, parse(theme[mix[3]]).lab];
    const w = Number(mix[2]) / 100;
    return toRgb(a.map((v, i) => v * w + b[i] * (1 - w)) as Lab);
  }
  const m = /^([\w-]+?)(?:\/(\d+))?$/.exec(expr)!;
  const { lab, alpha } = parse(theme[m[1]]);
  return blend(toRgb(lab), alpha * (m[2] === undefined ? 1 : Number(m[2]) / 100), under);
}

function paint(theme: Theme, className: string, prefix: string, under: Rgb): Rgb | undefined {
  const m = new RegExp(`(?:^|\\s)${prefix}(?!xs\\b|sm\\b)(\\S+?)(?=\\s|$)`).exec(className);
  return m ? resolve(theme, m[1], under) : undefined;
}

const themes = [
  ["light", tokens(":root")],
  ["dark", { ...tokens(":root"), ...tokens(".dark") }],
] as const;

const variants = ["neutral", "primary", "tertiary", "success", "warning", "info", "destructive"] as const;

describe.each(themes)("badge contrast in %s mode", (_mode, theme) => {
  const page = parse(theme.background).lab;
  const pageRgb = toRgb(page);

  describe.each(["solid", "subtle"] as const)("%s", (appearance) => {
    it.each(variants)("%s text holds 4.5:1", (variant) => {
      render(<Badge variant={variant} appearance={appearance}>Label</Badge>);
      const cls = screen.getByText("Label").className;
      const bg = paint(theme, cls, "bg-", pageRgb) ?? pageRgb;
      const fg = paint(theme, cls, "text-", bg) ?? resolve(theme, "foreground", bg);
      expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5);
    });
  });
});
