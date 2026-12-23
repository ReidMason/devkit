import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { Checkbox, Input, RadioGroup, RadioItem, Select, SelectTrigger, SelectValue, Textarea } from "./index";
import { applyStyles, outline, shadows } from "./test-styles";
import { parse, ratio, resolveTheme, themes, type Rgb, type Theme } from "./test-theme";

const selectTrigger = (props: { "aria-invalid"?: boolean }) => (
  <Select>
    <SelectTrigger aria-label="c" {...props}><SelectValue placeholder="Pick" /></SelectTrigger>
  </Select>
);

const controls: [string, string, (invalid?: boolean) => ReactNode][] = [
  ["Input", "14px", (invalid) => <Input aria-label="c" invalid={invalid} />],
  ["Textarea", "14px", (invalid) => <Textarea aria-label="c" invalid={invalid} />],
  ["Select", "14px", (invalid) => selectTrigger({ "aria-invalid": invalid })],
  ["Checkbox", "6px", (invalid) => <Checkbox aria-label="c" aria-invalid={invalid} />],
];

async function setup(ui: ReactNode) {
  render(<>{ui}<i data-testid="field" className="border border-input bg-field" /><i data-testid="bad" className="border border-destructive bg-destructive" /><i data-testid="ink" className="border border-primary bg-primary" /></>);
  await applyStyles();
}

const edge = (el: Element) => getComputedStyle(el).borderTopColor;
const fill = (el: Element) => getComputedStyle(el).backgroundColor;
const sample = (name: string) => screen.getByTestId(name);

describe.each(controls)("%s surface", (_name, radius, ui) => {
  it("is a flat well with an Input Edge", async () => {
    await setup(ui());
    const control = screen.getByLabelText("c");
    expect(outline(control)).toHaveLength(4);
    expect(edge(control)).toBe(edge(sample("field")));
    expect(fill(control)).toBe(fill(sample("field")));
    expect(getComputedStyle(control).borderTopLeftRadius).toBe(radius);
    expect(shadows(control)).toEqual([]);
  });

  it("has a destructive edge when invalid", async () => {
    await setup(ui(true));
    expect(edge(screen.getByLabelText("c"))).toBe(edge(sample("bad")));
  });
});

it("draws a radio as a flat circle on the same edge", async () => {
  await setup(<RadioGroup aria-label="g"><RadioItem value="a" aria-label="c" /></RadioGroup>);
  const radio = screen.getByRole("radio");
  expect(edge(radio)).toBe(edge(sample("field")));
  expect(shadows(radio)).toEqual([]);
});

it.each([["primary", false, "ink"], ["destructive", true, "bad"]] as const)("fills a chosen checkbox and radio edge with %s when invalid is %s", async (_name, invalid, swatch) => {
  await setup(
    <>
      <Checkbox aria-label="on" defaultChecked aria-invalid={invalid} />
      <Checkbox aria-label="some" checked="indeterminate" aria-invalid={invalid} />
      <RadioGroup aria-label="g" defaultValue="a"><RadioItem value="a" aria-label="r" aria-invalid={invalid} /></RadioGroup>
    </>,
  );
  for (const name of ["on", "some"]) {
    expect(fill(screen.getByLabelText(name))).toBe(fill(sample(swatch)));
    expect(edge(screen.getByLabelText(name))).toBe(edge(sample(swatch)));
  }
  expect(edge(screen.getByLabelText("r"))).toBe(edge(sample(swatch)));
});

it.each([["primary", false, "ink"], ["destructive", true, "bad"]] as const)("outlines a chosen radio card in %s when invalid is %s", async (_name, invalid, swatch) => {
  await setup(<RadioGroup aria-label="g" defaultValue="a"><RadioItem variant="card" value="a" label="Pick" aria-invalid={invalid} /></RadioGroup>);
  const card = screen.getByText("Pick").closest("label")!;
  expect(edge(card)).toBe(edge(sample(swatch)));
  expect(shadows(card)).toEqual([expect.stringContaining(edge(sample(swatch)))]);
});

it("dims a disabled checkbox like the other controls", async () => {
  await setup(<><Checkbox aria-label="c" disabled /><Input aria-label="i" disabled /></>);
  expect(getComputedStyle(screen.getByLabelText("c")).opacity).toBe(getComputedStyle(screen.getByLabelText("i")).opacity);
});

function over(theme: Theme, token: string, under: Rgb): Rgb {
  const { rgb, alpha } = parse(theme[token]);
  return rgb.map((v, i) => v * alpha + under[i] * (1 - alpha)) as Rgb;
}

describe.each(themes)("form edges in %s mode at hue %s", (_mode, _hue, theme) => {
  const page = parse(theme.background).rgb;
  const field = over(theme, "field", page);

  it.each(["primary", "destructive"])("keeps a %s edge at 3:1 against the field and the card", (token) => {
    expect(ratio(over(theme, token, field), field)).toBeGreaterThanOrEqual(3);
    expect(ratio(over(theme, token, page), over(theme, "card", page))).toBeGreaterThanOrEqual(3);
  });

  it.each(["primary", "destructive"])("keeps a %s mark legible on its fill", (token) => {
    expect(ratio(parse(theme[`${token}-foreground`]).rgb, parse(theme[token]).rgb)).toBeGreaterThanOrEqual(4.5);
  });

  it("keeps error text legible on the card and the page", () => {
    const error = parse(theme.destructive).rgb;
    expect(ratio(error, over(theme, "card", page))).toBeGreaterThanOrEqual(4.5);
    expect(ratio(error, page)).toBeGreaterThanOrEqual(4.5);
  });

  it("keeps placeholders legible on the field and the hovered Select", () => {
    for (const fill of [field, over(theme, "muted", page)])
      expect(ratio(over(theme, "muted-foreground", fill), fill)).toBeGreaterThanOrEqual(4.5);
  });
});

it.each(["light", "dark"] as const)("keeps a 3:1 edge around the muted fill of a read-only or hovered control in %s mode", (mode) => {
  const theme = resolveTheme(mode);
  const page = parse(theme.background).rgb;
  const muted = over(theme, "muted", page);
  expect(ratio(over(theme, "input", muted), muted)).toBeGreaterThanOrEqual(3);
});
