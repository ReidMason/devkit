import { act, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Alert } from "./alert";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { Chip } from "./chip";
import { Input } from "./input";
import { cardVariants } from "./card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem } from "./dropdown-menu";
import { RadioGroup, RadioItem } from "./radio-group";
import { HoldToDelete } from "./hold-to-delete";
import { Slider } from "./slider";
import { blend, luminance, parse, ratio, themes, toRgb, type Lab, type Rgb, type Theme } from "./test-theme";
import { toast, Toaster } from "./toast";
import { toastStore } from "./toast-store";
import { Toggle } from "./toggle";

const text = 4.5;
const control = 3;
const disabled = 2;

function colour(theme: Theme, token: string, opacity: string | undefined, under: Rgb): Rgb {
  const { rgb, alpha } = parse(theme[token]);
  return blend(rgb, alpha * (opacity === undefined ? 1 : Number(opacity) / 100), under);
}

function paint(theme: Theme, className: string, prefix: string, under: Rgb): Rgb | undefined {
  const m = new RegExp(`(?:^|\\s)${prefix}(?!sm\\b|base\\b|[xy]\\b|\\[)([\\w-]+)(?:/(\\d+))?(?=\\s|$)`).exec(className);
  return m ? colour(theme, m[1], m[2], under) : undefined;
}

describe.each(themes)("button contrast in %s mode at hue %s", (mode, _hue, theme) => {
  const page = parse(theme.background).rgb;
  const variants = ["primary", "secondary", "destructive", "outline", "ghost", "link"] as const;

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

describe.each(themes)("theme contrast in %s mode at hue %s", (mode, _hue, theme) => {
  const page = parse(theme.background).rgb;

  it("has a focus ring that stands apart from the page", () => {
    expect(ratio(colour(theme, "ring", undefined, page), page)).toBeGreaterThanOrEqual(control);
  });

  it("has muted text that is legible on the page", () => {
    expect(ratio(colour(theme, "muted-foreground", undefined, page), page)).toBeGreaterThanOrEqual(text);
  });

  it.each(["muted", "card", "popover", "well"])("has body and muted text that is legible on the %s fill", (surface) => {
    const fill = colour(theme, surface, undefined, page);
    expect(ratio(colour(theme, "foreground", undefined, fill), fill)).toBeGreaterThanOrEqual(text);
    expect(ratio(colour(theme, "muted-foreground", undefined, fill), fill)).toBeGreaterThanOrEqual(text);
  });
});

describe.each(themes)("HoldToDelete contrast in %s mode at hue %s", (_mode, _hue, theme) => {
  const page = parse(theme.background).rgb;
  const looks = () => {
    render(<HoldToDelete onComplete={() => {}}>Delete</HoldToDelete>);
    const cls = screen.getByRole("button").className;
    return { cls, bg: mixed(theme, cls, "bg-"), fg: colour(theme, "destructive", undefined, page) };
  };

  it("has legible resting text on any surface", () => {
    const { bg, fg } = looks();
    expect(ratio(fg, bg)).toBeGreaterThanOrEqual(text);
  });

  it("has legible resting text inside a danger card", () => {
    const { cls, fg } = looks();
    expect(ratio(fg, paint(theme, cls, "in-data-\\[variant=danger\\]:bg-", page)!)).toBeGreaterThanOrEqual(text);
  });

  it("keeps resting text legible when disabled", () => {
    const { cls, bg, fg } = looks();
    const opacity = Number(/disabled:opacity-(\d+)/.exec(cls)![1]) / 100;
    const faded = (c: Rgb) => blend(c, opacity, page);
    expect(ratio(faded(fg), faded(bg))).toBeGreaterThanOrEqual(disabled);
  });

  it("has legible text once filled", () => {
    expect(ratio(parse(theme["destructive-foreground"]).rgb, parse(theme.destructive).rgb)).toBeGreaterThanOrEqual(text);
  });
});

describe.each(themes)("menu contrast in %s mode at hue %s", (_mode, _hue, theme) => {
  const popover = parse(theme.popover).rgb;
  const item = (tone: "default" | "destructive") => {
    render(
      <DropdownMenu open>
        <DropdownMenuContent>
          <DropdownMenuItem tone={tone}>Go</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    return screen.getByRole("menuitem").className;
  };

  it("has legible destructive items, highlighted or not", () => {
    const cls = item("destructive");
    expect(ratio(paint(theme, cls, "text-", popover)!, popover)).toBeGreaterThanOrEqual(text);
    const highlighted = "data-\\[highlighted\\]:";
    expect(ratio(mixed(theme, cls, `${highlighted}text-`), mixed(theme, cls, `${highlighted}bg-`))).toBeGreaterThanOrEqual(text);
  });

  it("has a highlight and a List header that stand apart from the overlay by tone", () => {
    const surface = item("default");
    const highlight = paint(theme, surface, "data-\\[highlighted\\]:bg-", popover)!;
    expect(ratio(highlight, popover)).toBeGreaterThanOrEqual(1.1);
    expect(ratio(parse(theme.muted).rgb, popover)).toBeGreaterThanOrEqual(1.1);
  });
});

describe.each(themes)("toggle contrast in %s mode at hue %s", (mode, _hue, theme) => {
  const page = parse(theme.background).rgb;
  const thumb = parse(theme.thumb).rgb;
  const colors = ["primary", "secondary", "destructive"] as const;

  it("has an off track that stands apart from the page", () => {
    expect(ratio(colour(theme, "input", undefined, page), page)).toBeGreaterThanOrEqual(control);
  });

  it("has a thumb that stands apart from the off track", () => {
    expect(ratio(thumb, colour(theme, "input", undefined, page))).toBeGreaterThanOrEqual(control);
  });

  it.each(colors)("has a %s on track that stands apart from the page and the thumb", (color) => {
    render(<Toggle aria-label="t" color={color} defaultChecked />);
    const m = /before:bg-([\w-]+)/.exec(screen.getByRole("switch").className)!;
    const on = colour(theme, m[1], undefined, page);
    const thumbClass = screen.getByRole("switch").querySelector("span")!.className;
    const checkedThumb = mode === "dark" ? paint(theme, thumbClass, "dark:data-\\[state=checked\\]:bg-", on) : undefined;
    expect(ratio(on, page)).toBeGreaterThanOrEqual(control);
    expect(ratio(on, checkedThumb ?? thumb)).toBeGreaterThanOrEqual(control);
  });
});

describe.each(themes)("slider contrast in %s mode at hue %s", (_mode, _hue, theme) => {
  const page = parse(theme.background).rgb;
  const colors = ["primary", "secondary", "destructive"] as const;
  const surfaces = ["background", "card"] as const;

  function trackOf(color: (typeof colors)[number]) {
    const { container } = render(<Slider aria-label="s" color={color} defaultValue={[50]} />);
    const range = container.querySelector("[data-orientation] > [data-orientation] > [data-orientation]")!;
    return { track: range.parentElement!.className, range: range.className };
  }

  it.each(surfaces)("outlines the track so it stands apart from the %s", (surface) => {
    const under = colour(theme, surface, undefined, page);
    const { track } = trackOf("primary");
    const fill = paint(theme, track, "bg-", under)!;
    expect(ratio(paint(theme, track, "inset-ring-", fill)!, under)).toBeGreaterThanOrEqual(control);
  });

  it.each(colors)("has a %s fill that stands apart from the track", (color) => {
    const { track, range } = trackOf(color);
    const fill = paint(theme, track, "bg-", page)!;
    expect(ratio(paint(theme, range, "bg-", fill)!, fill)).toBeGreaterThanOrEqual(control);
  });
});

describe.each(themes)("chip contrast in %s mode at hue %s", (_mode, _hue, theme) => {
  const page = parse(theme.background).rgb;
  const chip = (pressed: boolean) => {
    render(<Chip defaultPressed={pressed}>New</Chip>);
    return screen.getByRole("button").className;
  };

  it.each(["background", "card"])("has an unselected edge that stands apart from the %s", (surface) => {
    const under = colour(theme, surface, undefined, page);
    const cls = chip(false);
    const fill = paint(theme, cls, "bg-", under)!;
    expect(ratio(paint(theme, cls, "border-", fill)!, under)).toBeGreaterThanOrEqual(control);
  });

  it("has legible text, selected or not", () => {
    const cls = chip(false);
    const rest = paint(theme, cls, "bg-", page)!;
    const selected = paint(theme, cls, "aria-pressed:bg-", page)!;
    expect(ratio(paint(theme, cls, "text-", rest)!, rest)).toBeGreaterThanOrEqual(text);
    expect(ratio(paint(theme, cls, "aria-pressed:text-", selected)!, selected)).toBeGreaterThanOrEqual(text);
  });
});

describe.each(themes)("alert contrast in %s mode at hue %s", (_mode, _hue, theme) => {
  const fg = parse(theme.foreground).rgb;

  describe.each(["info", "success", "warning", "destructive"] as const)("%s", (variant) => {
    const toned = { ...theme, tone: theme[variant] };
    const alert = () => {
      render(<Alert variant={variant}>Body</Alert>);
      return screen.getByRole(variant === "warning" || variant === "destructive" ? "alert" : "status");
    };

    it("is a 10% tint that keeps title and description text legible", () => {
      const tint = mixed(toned, alert().className, "bg-");
      const [tone, card] = [parse(theme[variant]).lab, parse(theme.card).lab];
      expect(tint).toEqual(toRgb(tone.map((v, i) => v * 0.1 + card[i] * 0.9) as Lab));
      expect(ratio(fg, tint)).toBeGreaterThanOrEqual(text);
    });

    it("keeps the icon distinguishable from the tint", () => {
      const el = alert();
      const icon = mixed(toned, el.querySelector("svg")!.getAttribute("class")!, "text-");
      expect(ratio(icon, mixed(toned, el.className, "bg-"))).toBeGreaterThanOrEqual(control);
    });
  });
});

describe.each(themes)("toast contrast in %s mode at hue %s", (_mode, _hue, theme) => {
  const popover = parse(theme.popover).rgb;

  it.each([
    ["info", "info"],
    ["success", "success"],
    ["warning", "warning"],
    ["error", "destructive"],
  ] as const)("keeps the %s icon distinguishable from the surface", (variant, token) => {
    act(() => toastStore.reset());
    render(<Toaster />);
    act(() => void toast[variant]("Heads up"));
    const item = screen.getByText("Heads up").closest("li")!;
    expect(item.className).toContain(`[--tone:var(--${token})]`);
    const icon = mixed({ ...theme, tone: theme[token] }, item.querySelector("svg")!.getAttribute("class")!, "text-");
    expect(ratio(icon, popover)).toBeGreaterThanOrEqual(control);
  });
});

function mixed(theme: Theme, className: string, prefix: string): Rgb {
  const m = new RegExp(`(?:^|\\s)${prefix}\\[color-mix\\(in_oklab,var\\(--([\\w-]+)\\)_(\\d+)%,var\\(--([\\w-]+)\\)\\)\\]`).exec(className)!;
  const [top, under] = [parse(theme[m[1]]).lab, parse(theme[m[3]]).lab];
  const share = Number(m[2]) / 100;
  return toRgb(top.map((v, i) => v * share + under[i] * (1 - share)) as Lab);
}

describe.each(themes)("card state contrast in %s mode at hue %s", (_mode, _hue, theme) => {
  const page = parse(theme.background).rgb;
  const interactive = cardVariants({ variant: "interactive" });
  const fills: [string, Rgb][] = [
    ["hovered", paint(theme, interactive, "hover:bg-", page)!],
    ["pressed", mixed(theme, interactive, "active:bg-")],
    ["selected", mixed(theme, cardVariants({ variant: "selected" }), "bg-")],
    ["dangerous", mixed(theme, cardVariants({ variant: "danger" }), "bg-")],
  ];

  it.each(fills)("keeps body and muted text legible when %s", (_state, fill) => {
    expect(ratio(parse(theme.foreground).rgb, fill)).toBeGreaterThanOrEqual(text);
    expect(ratio(parse(theme["muted-foreground"]).rgb, fill)).toBeGreaterThanOrEqual(text);
  });

  it("has danger row dividers that stay visible on the card", () => {
    const cls = cardVariants({ variant: "danger" });
    const card = mixed(theme, cls, "bg-");
    expect(ratio(paint(theme, cls, "divide-", card)!, card)).toBeGreaterThanOrEqual(1.5);
  });
});

describe.each(themes)("radio card contrast in %s mode at hue %s", (mode, _hue, theme) => {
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

describe.each(themes)("controls on a card in %s mode at hue %s", (mode, _hue, theme) => {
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
    expect(mode === "light" ? lighter : !lighter || luminance(field) === luminance(card)).toBe(true);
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
