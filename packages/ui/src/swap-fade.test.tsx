import { render, screen } from "@testing-library/react";
import { SwapFade } from "./index";

describe("SwapFade", () => {
  it("fades and rises with the reveal timing, only when motion is safe", () => {
    render(<SwapFade swapKey="a">Panel</SwapFade>);
    const className = screen.getByText("Panel").className;
    expect(className).toContain("motion-safe:animate-[swap-in_var(--transition-duration-reveal)_var(--ease-flow)");
    expect(className).not.toMatch(/(^| )animate-/);
  });

  it("replays when the key changes but not on unrelated re-renders", () => {
    const { rerender } = render(<SwapFade swapKey="a">Panel</SwapFade>);
    const first = screen.getByText("Panel");
    rerender(<SwapFade swapKey="a">Panel</SwapFade>);
    expect(screen.getByText("Panel")).toBe(first);
    rerender(<SwapFade swapKey="b">Panel</SwapFade>);
    expect(screen.getByText("Panel")).not.toBe(first);
  });

  it("merges className and forwards native props", () => {
    render(
      <SwapFade swapKey="a" className="p-4" data-testid="p">
        Panel
      </SwapFade>,
    );
    expect(screen.getByTestId("p")).toHaveClass("p-4");
  });
});
