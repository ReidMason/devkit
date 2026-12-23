import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge } from "./badge";
import { blend, parse, ratio, themes, toRgb, type Lab, type Rgb, type Theme } from "./test-theme";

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

const variants = ["neutral", "primary", "success", "warning", "info", "destructive"] as const;

describe.each(themes)("badge contrast in %s mode at hue %s", (_mode, _hue, theme) => {
  describe.each(["background", "card", "well"].flatMap((surface) => [["solid", surface], ["subtle", surface]] as const))("%s on %s", (appearance, surface) => {
    const pageRgb = toRgb(parse(theme[surface]).lab);

    it.each(variants)("%s text holds 4.5:1", (variant) => {
      render(<Badge variant={variant} appearance={appearance}>Label</Badge>);
      const cls = screen.getByText("Label").className;
      const bg = paint(theme, cls, "bg-", pageRgb) ?? pageRgb;
      const fg = paint(theme, cls, "text-", bg) ?? resolve(theme, "foreground", bg);
      expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5);
    });
  });
});
