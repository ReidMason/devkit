import { readFileSync } from "node:fs";

export type Lab = [number, number, number];
export type Rgb = [number, number, number];
export type Theme = Record<string, string>;
export type Mode = "light" | "dark";

const css = readFileSync("src/theme.css", "utf8");

export function block(selector: string): string {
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

export function declarations(selector: string): Theme {
  return Object.fromEntries([...block(selector).matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2]]));
}

function resolveValue(value: string, vars: Theme): string {
  const substituted = value.replace(/var\(--([\w-]+)\)/g, (_, name: string) => {
    if (!(name in vars)) throw new Error(`--${name} is not defined`);
    return resolveValue(vars[name], vars);
  });
  return substituted.replace(/calc\(([\d.]+) \* ([\d.]+)\)/g, (_, a: string, b: string) => (Number(a) * Number(b)).toFixed(5));
}

export function resolveTheme(mode: Mode, overrides: Theme = {}): Theme {
  const vars = { ...declarations(":root"), ...(mode === "dark" ? declarations(".dark") : {}), ...overrides };
  return Object.fromEntries(Object.entries(vars).map(([name, value]) => [name, resolveValue(value, vars)]));
}

const defaultHue = declarations(":root")["theme-hue"];
const hues = [defaultHue, "25", "80", "150", "200", "265"];

export const themes = (["light", "dark"] as const).flatMap((mode) =>
  hues.map((hue) => [mode, hue, resolveTheme(mode, { "theme-hue": hue })] as const),
);

const encode = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const decode = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const clamp = (c: number) => Math.min(1, Math.max(0, c));

export function toRgb([l, a, b]: Lab): Rgb {
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ].map((v) => encode(clamp(v))) as Rgb;
}

export function parse(value: string): { lab: Lab; rgb: Rgb; alpha: number } {
  const m = /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+)%)?\)$/.exec(value);
  if (!m) throw new Error(`not an oklch colour: ${value}`);
  const [l, c, h] = [Number(m[1]), Number(m[2]), (Number(m[3]) * Math.PI) / 180];
  const lab: Lab = [l, c * Math.cos(h), c * Math.sin(h)];
  return { lab, rgb: toRgb(lab), alpha: m[4] === undefined ? 1 : Number(m[4]) / 100 };
}

export function blend(top: Rgb, alpha: number, under: Rgb): Rgb {
  return top.map((v, i) => v * alpha + under[i] * (1 - alpha)) as Rgb;
}

export function luminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map(decode);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function ratio(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
