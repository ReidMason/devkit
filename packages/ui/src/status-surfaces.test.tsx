import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Alert, Badge, Banner, EmptyState } from "./index";
import { applyStyles, outline } from "./test-styles";
import { parse, ratio, themes } from "./test-theme";

const style = (el: Element) => getComputedStyle(el);

describe("Badge", () => {
  it.each(["sm", "md"] as const)("is a pill at size %s, and so is its remove button", async (size) => {
    render(<Badge size={size} data-testid="badge" onRemove={() => {}}>design</Badge>);
    await applyStyles();
    for (const el of [screen.getByTestId("badge"), screen.getByRole("button")]) {
      expect(parseFloat(style(el).borderTopLeftRadius)).toBeGreaterThan(100);
    }
  });
});

describe("Alert and Banner", () => {
  it("rounds an Alert and squares off a full-width Banner", async () => {
    render(
      <>
        <Alert data-testid="alert">A</Alert>
        <Banner data-testid="banner">B</Banner>
      </>,
    );
    await applyStyles();
    expect(style(screen.getByTestId("alert")).borderTopLeftRadius).toBe("20px");
    expect(outline(screen.getByTestId("alert"))).toEqual(["Top", "Right", "Bottom", "Left"]);
    expect(style(screen.getByTestId("banner")).borderTopLeftRadius).toBe("0px");
    expect(outline(screen.getByTestId("banner"))).toEqual(["Top", "Bottom"]);
  });

  it.each([Alert, Banner])("keeps the title and description in the foreground colour", async (Component) => {
    render(
      <>
        <Component title="Title">Description</Component>
        <span className="text-foreground">Reference</span>
      </>,
    );
    await applyStyles();
    const ink = style(screen.getByText("Reference")).color;
    expect(style(screen.getByText("Title")).color).toBe(ink);
    expect(style(screen.getByText("Description")).color).toBe(ink);
  });
});

describe("EmptyState", () => {
  it.each(["full", "compact"] as const)("is a borderless 20px well when %s", async (size) => {
    render(
      <>
        <EmptyState title="Empty" size={size} data-testid="empty" />
        <span data-testid="well" className="bg-well" />
      </>,
    );
    await applyStyles();
    const empty = screen.getByTestId("empty");
    expect(style(empty).borderTopLeftRadius).toBe("20px");
    expect(outline(empty)).toEqual([]);
    expect(style(empty).backgroundColor).toBe(style(screen.getByTestId("well")).backgroundColor);
  });

  it.each(themes)("has a well that stands apart from the page and a card by tone in %s mode at hue %s", (_mode, _hue, theme) => {
    for (const under of ["background", "card"])
      expect(ratio(parse(theme.well).rgb, parse(theme[under]).rgb)).toBeGreaterThanOrEqual(1.07);
  });

  it.each(themes)("has an icon colour that stands apart from its droplet in %s mode at hue %s", (_mode, _hue, theme) => {
    expect(ratio(parse(theme.foreground).rgb, parse(theme.tint).rgb)).toBeGreaterThanOrEqual(3);
  });
});
