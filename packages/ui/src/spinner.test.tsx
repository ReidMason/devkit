import { render, screen } from "@testing-library/react";
import { Button, Spinner } from "./index";
import { blend, block, parse, ratio, themes } from "./test-theme";

describe("Spinner", () => {
  it("is announced as a status when labelled", () => {
    render(<Spinner label="Loading results" />);
    expect(screen.getByRole("status", { name: "Loading results" })).toBeInTheDocument();
  });

  it("is hidden from assistive tech without a label", () => {
    const { container } = render(<Spinner />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  });

  it("carries its own merge effect, so removing one Spinner leaves the others intact", () => {
    const { container } = render(
      <>
        <Spinner label="First" />
        <Spinner label="Second" />
      </>,
    );
    const ids = [...container.querySelectorAll("filter")].map((filter) => filter.id);
    expect(new Set(ids).size).toBe(2);
    for (const spinner of screen.getAllByRole("status")) {
      const own = spinner.querySelector("filter")!.id;
      expect(spinner.querySelector("g")).toHaveAttribute("filter", `url(#${own})`);
    }
  });

  it("is what Button shows while loading", () => {
    render(<Button loading>Save</Button>);
    expect(screen.getByRole("button").querySelector("[data-spinner]")).toHaveClass("absolute");
  });
});

describe.each(themes)("faded Spinner contrast in %s mode at hue %s", (_mode, _hue, theme) => {
  const faintest = Number(/opacity: ([\d.]+)/.exec(block("@keyframes droplet-fade"))![1]);

  it.each([
    ["primary-foreground", "primary"],
    ["secondary-foreground", "secondary"],
    ["destructive-foreground", "destructive"],
    ["foreground", "background"],
    ["primary", "background"],
    ["muted-foreground", "background"],
    ["muted-foreground", "card"],
  ])("keeps %s droplets at 3:1 on %s", (ink, fill) => {
    const under = parse(theme[fill]).rgb;
    expect(ratio(blend(parse(theme[ink]).rgb, faintest, under), under)).toBeGreaterThanOrEqual(3);
  });
});
