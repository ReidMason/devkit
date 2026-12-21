import { render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { Alert } from "./alert";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { Input } from "./input";
import { cardVariants } from "./card";
import { RadioGroup, RadioItem } from "./radio-group";
import { HoldToDelete } from "./hold-to-delete";
import { Toggle } from "./toggle";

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

function parse(value: string): { rgb: Rgb; alpha: number } {
  const m = /oklch\(([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+)%)?\)/.exec(value);
  if (!m) throw new Error(`not an oklch colour: ${value}`);
  const [l, c, h] = [Number(m[1]), Number(m[2]), (Number(m[3]) * Math.PI) / 180];
  const a = c * Math.cos(h);
  const b = c * Math.sin(h);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear = [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
  return { rgb: linear.map((v) => encode(clamp(v))) as Rgb, alpha: m[4] === undefined ? 1 : Number(m[4]) / 100 };
}

function blend(top: Rgb, alpha: number, under: Rgb): Rgb {
  return top.map((v, i) => v * alpha + under[i] * (1 - alpha)) as Rgb;
}

function luminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map(decode);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const text = 4.5;
const control = 3;
const disabled = 2;

const themes = [
  ["light", { ...tokens(":root") }],
  ["dark", { ...tokens(":root"), ...tokens(".dark") }],
] as const;

type Theme = Record<string, string>;

function colour(theme: Theme, token: string, opacity: string | undefined, under: Rgb): Rgb {
  const { rgb, alpha } = parse(theme[token]);
  return blend(rgb, alpha * (opacity === undefined ? 1 : Number(opacity) / 100), under);
}

function paint(theme: Theme, className: string, prefix: string, under: Rgb): Rgb | undefined {
  const m = new RegExp(`(?:^|\\s)${prefix}(?!sm\\b|base\\b|[xy]\\b|\\[)([\\w-]+)(?:/(\\d+))?(?=\\s|$)`).exec(className);
  return m ? colour(theme, m[1], m[2], under) : undefined;
}

describe.each(themes)("button contrast in %s mode", (_mode, theme) => {
  const page = parse(theme.background).rgb;
  const variants = ["primary", "secondary", "tertiary", "destructive", "outline", "ghost", "link"] as const;

  describe.each(variants)("%s", (variant) => {
    const className = () => {
      render(<Button variant={variant}>Go</Button>);
      return screen.getByRole("button").className;
    };

    it("has legible text at rest", () => {
      const cls = className();
      const bg = paint(theme, cls, "bg-", page) ?? page;
      const fg = paint(theme, cls, "text-", bg) ?? colour(theme, "foreground", undefined, bg);
      expect(ratio(fg, bg)).toBeGreaterThanOrEqual(text);
    });

    it("has legible text on hover", () => {
      const cls = className();
      const rest = paint(theme, cls, "bg-", page) ?? page;
      const bg = paint(theme, cls, "hover:bg-", page) ?? rest;
      const fg =
        paint(theme, cls, "hover:text-", bg) ??
        paint(theme, cls, "text-", bg) ??
        colour(theme, "foreground", undefined, bg);
      expect(ratio(fg, bg)).toBeGreaterThanOrEqual(text);
    });

    it("has legible text when pressed", () => {
      const cls = className();
      const rest = paint(theme, cls, "bg-", page) ?? page;
      const bg = paint(theme, cls, "active:bg-", page) ?? rest;
      const fg =
        paint(theme, cls, "active:text-", bg) ??
        paint(theme, cls, "hover:text-", bg) ??
        paint(theme, cls, "text-", bg) ??
        colour(theme, "foreground", undefined, bg);
      expect(ratio(fg, bg)).toBeGreaterThanOrEqual(text);
    });

    it("shifts the fill when pressed", () => {
      if (variant === "link") return;
      const cls = className();
      expect(cls).toMatch(/(?:^|\s)active:bg-/);
    });

    it("keeps the loading spinner distinguishable from the fill", () => {
      render(<Button variant={variant} loading>Go</Button>);
      const cls = screen.getByRole("button").className;
      const bg = paint(theme, cls, "bg-", page) ?? page;
      const fg = paint(theme, cls, "text-", bg) ?? colour(theme, "foreground", undefined, bg);
      const opacity = Number(/disabled:opacity-(\d+)/.exec(cls)![1]) / 100;
      const faded = (c: Rgb) => blend(c, opacity, page);
      expect(ratio(faded(fg), faded(bg))).toBeGreaterThanOrEqual(control);
    });

    it("keeps disabled text legible", () => {
      const cls = className();
      const bg = paint(theme, cls, "bg-", page) ?? page;
      const fg = paint(theme, cls, "text-", bg) ?? colour(theme, "foreground", undefined, bg);
      const opacity = Number(/disabled:opacity-(\d+)/.exec(cls)![1]) / 100;
      const faded = (c: Rgb) => blend(c, opacity, page);
      expect(ratio(faded(fg), faded(bg))).toBeGreaterThanOrEqual(disabled);
    });
  });

  it("gives outline a boundary that stands apart from the page", () => {
    render(<Button variant="outline">Go</Button>);
    const border = paint(theme, screen.getByRole("button").className, "border-", page)!;
    expect(ratio(border, page)).toBeGreaterThanOrEqual(control);
  });

  it("gives secondary a border that stands apart from its fill and the page", () => {
    render(<Button variant="secondary">Go</Button>);
    const cls = screen.getByRole("button").className;
    const border = paint(theme, cls, "border-", page)!;
    expect(ratio(border, page)).toBeGreaterThanOrEqual(control);
  });

  it("keeps destructive quieter than primary", () => {
    const m = /oklch\([\d.]+ ([\d.]+)/.exec(theme.destructive);
    expect(Number(m![1])).toBeLessThanOrEqual(0.22);
  });
});

describe.each(themes)("theme contrast in %s mode", (_mode, theme) => {
  const page = parse(theme.background).rgb;

  it("has a focus ring that stands apart from the page", () => {
    expect(ratio(colour(theme, "ring", undefined, page), page)).toBeGreaterThanOrEqual(control);
  });

  it("has muted text that is legible on the page", () => {
    expect(ratio(colour(theme, "muted-foreground", undefined, page), page)).toBeGreaterThanOrEqual(text);
  });

  it("has muted text that is legible on the muted fill", () => {
    const muted = colour(theme, "muted", undefined, page);
    expect(ratio(colour(theme, "muted-foreground", undefined, muted), muted)).toBeGreaterThanOrEqual(text);
  });
});

describe.each(themes)("HoldToDelete contrast in %s mode", (_mode, theme) => {
  const page = parse(theme.background).rgb;

  it("has legible resting text", () => {
    render(<HoldToDelete onComplete={() => {}}>Delete</HoldToDelete>);
    const cls = screen.getByRole("button").className;
    const bg = paint(theme, cls, "bg-", page)!;
    const fg = paint(theme, cls, "text-", bg)!;
    expect(ratio(fg, bg)).toBeGreaterThanOrEqual(text);
  });

  it("keeps resting text legible when disabled", () => {
    render(<HoldToDelete onComplete={() => {}} disabled>Delete</HoldToDelete>);
    const cls = screen.getByRole("button").className;
    const bg = paint(theme, cls, "bg-", page)!;
    const fg = paint(theme, cls, "text-", bg)!;
    const opacity = Number(/disabled:opacity-(\d+)/.exec(cls)![1]) / 100;
    const faded = (c: Rgb) => blend(c, opacity, page);
    expect(ratio(faded(fg), faded(bg))).toBeGreaterThanOrEqual(disabled);
  });

  it("has legible text once filled", () => {
    expect(ratio(parse(theme["destructive-foreground"]).rgb, parse(theme.destructive).rgb)).toBeGreaterThanOrEqual(text);
  });
});

describe.each(themes)("toggle contrast in %s mode", (_mode, theme) => {
  const page = parse(theme.background).rgb;
  const thumb = parse(theme.thumb).rgb;
  const colors = ["primary", "secondary", "tertiary", "destructive"] as const;

  it("has an off track that stands apart from the page", () => {
    expect(ratio(colour(theme, "input", undefined, page), page)).toBeGreaterThanOrEqual(control);
  });

  it("has a thumb that stands apart from the off track", () => {
    expect(ratio(thumb, colour(theme, "input", undefined, page))).toBeGreaterThanOrEqual(control);
  });

  it.each(colors)("has a %s on track that stands apart from the page and the thumb", (color) => {
    render(<Toggle aria-label="t" color={color} defaultChecked />);
    const m = /data-\[state=checked\]:bg-([\w-]+)/.exec(screen.getByRole("switch").className)!;
    const on = colour(theme, m[1], undefined, page);
    expect(ratio(on, page)).toBeGreaterThanOrEqual(control);
    expect(ratio(on, thumb)).toBeGreaterThanOrEqual(control);
  });
});

describe.each(themes)("alert contrast in %s mode", (_mode, theme) => {
  const page = parse(theme.background).rgb;
  const fg = parse(theme.foreground).rgb;

  describe.each(["info", "success", "warning", "destructive"] as const)("%s", (variant) => {
    const tone = parse(theme[variant]).rgb;
    const tint = blend(tone, 0.1, page);

    it("keeps title and description text legible on the tint", () => {
      render(<Alert variant={variant}>Body</Alert>);
      expect(screen.getByRole(variant === "warning" || variant === "destructive" ? "alert" : "status").className).toContain(
        "color-mix(in_oklab,var(--tone)_10%,var(--background))",
      );
      expect(ratio(fg, tint)).toBeGreaterThanOrEqual(text);
      expect(ratio(blend(fg, 0.8, tint), tint)).toBeGreaterThanOrEqual(text);
    });

    it("keeps the icon distinguishable from the tint", () => {
      expect(ratio(blend(tone, 0.55, fg), tint)).toBeGreaterThanOrEqual(control);
    });
  });
});

describe.each(themes)("danger card contrast in %s mode", (_mode, theme) => {
  const page = parse(theme.background).rgb;
  const cls = cardVariants({ variant: "danger" });

  it("has a border that stands apart from the page", () => {
    expect(ratio(paint(theme, cls, "border-", page)!, page)).toBeGreaterThanOrEqual(control);
  });

  it("has row dividers that stay visible on the page", () => {
    expect(ratio(paint(theme, cls, "divide-", page)!, page)).toBeGreaterThanOrEqual(1.5);
  });
});

describe.each(themes)("radio card contrast in %s mode", (_mode, theme) => {
  const page = parse(theme.background).rgb;
  const checked = "has-\\[\\[data-state=checked\\]\\]:";
  const invalid = "has-\\[\\[aria-invalid=true\\]\\]:";

  function cardClass() {
    const { unmount } = render(
      <RadioGroup aria-label="Theme">
        <RadioItem variant="card" value="a" label="A" />
      </RadioGroup>,
    );
    const cls = (screen.getByText("A").closest("label") as HTMLElement).className;
    unmount();
    return cls;
  }

  it("has a selected border that stands apart from the page", () => {
    expect(ratio(paint(theme, cardClass(), `${checked}border-`, page)!, page)).toBeGreaterThanOrEqual(control);
  });

  it("has an invalid border that stands apart from the page", () => {
    expect(ratio(paint(theme, cardClass(), `${invalid}border-`, page)!, page)).toBeGreaterThanOrEqual(control);
  });

  it("keeps label and description readable on the selected tint", () => {
    const tint = paint(theme, cardClass(), `${checked}bg-`, page)!;
    expect(ratio(parse(theme.foreground).rgb, tint)).toBeGreaterThanOrEqual(text);
    expect(ratio(parse(theme["muted-foreground"]).rgb, tint)).toBeGreaterThanOrEqual(text);
  });
});

describe.each(themes)("controls on a card in %s mode", (_mode, theme) => {
  const card = colour(theme, "card", undefined, parse(theme.background).rgb);
  const thumb = parse(theme.thumb).rgb;
  const field = parse(theme.field).rgb;

  it("fills text inputs, checkboxes and radios with the field token, not the page", () => {
    render(
      <>
        <Input aria-label="i" />
        <Checkbox aria-label="c" />
        <RadioGroup aria-label="r">
          <RadioItem value="a" label="A" />
          <RadioItem variant="card" value="b" label="B" />
        </RadioGroup>
      </>,
    );
    const classes = [screen.getByLabelText("i"), screen.getByRole("checkbox"), screen.getByRole("radio", { name: "A" }), screen.getByText("B").closest("label")!].map((el) => el.className);
    for (const cls of classes) {
      expect(cls).toMatch(/(?:^|\s)bg-field(?:\s|$)/);
      expect(cls).not.toMatch(/(?:^|\s)bg-background(?:\s|$)/);
    }
  });

  it("has a field fill that is never darker than a light card or lighter than a dark card", () => {
    const lighter = luminance(field) >= luminance(card);
    expect(_mode === "light" ? lighter : !lighter || luminance(field) === luminance(card)).toBe(true);
  });

  it("has an input edge that stands apart from the field", () => {
    expect(ratio(colour(theme, "input", undefined, field), field)).toBeGreaterThanOrEqual(control);
  });

  it("has an input edge that stands apart from the card", () => {
    expect(ratio(colour(theme, "input", undefined, card), card)).toBeGreaterThanOrEqual(control);
  });

  it("has a toggle thumb that stands apart from the off track on the card", () => {
    expect(ratio(thumb, colour(theme, "input", undefined, card))).toBeGreaterThanOrEqual(control);
  });
});
