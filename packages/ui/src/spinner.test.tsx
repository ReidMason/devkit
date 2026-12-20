import { render, screen } from "@testing-library/react";
import { Button, Spinner } from "./index";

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

  it.each([
    ["sm", "size-3"],
    ["md", "size-4"],
    ["lg", "size-6"],
  ] as const)("renders the %s size", (size, cls) => {
    const { container } = render(<Spinner size={size} />);
    expect(container.firstElementChild).toHaveClass(cls);
  });

  it("slows rather than stops under reduced motion", () => {
    const { container } = render(<Spinner />);
    expect(container.firstElementChild?.className).toContain("motion-reduce:animate-[spin_2s_linear_infinite]");
  });

  it("is what Button shows while loading", () => {
    render(<Button loading>Save</Button>);
    expect(screen.getByRole("button").querySelector("[data-spinner]")).toHaveClass("absolute");
  });
});
