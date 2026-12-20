import { render, screen } from "@testing-library/react";
import { Progress } from "./index";

describe("Progress", () => {
  it("exposes a determinate progressbar with value and percent text", () => {
    render(<Progress value={40} aria-label="Upload" />);
    const bar = screen.getByRole("progressbar", { name: "Upload" });
    expect(bar).toHaveAttribute("aria-valuenow", "40");
    expect(bar).toHaveAttribute("aria-valuemax", "100");
    expect(bar).toHaveAttribute("aria-valuetext", "40%");
  });

  it("is indeterminate without a value", () => {
    render(<Progress aria-label="Loading" />);
    const bar = screen.getByRole("progressbar");
    expect(bar).not.toHaveAttribute("aria-valuenow");
    expect(bar).toHaveAttribute("data-state", "indeterminate");
    expect(bar.querySelector("[data-indeterminate]")).toBeInTheDocument();
  });

  it("clamps out-of-range values", () => {
    render(<Progress value={150} aria-label="Over" />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
  });

  it("names the bar from its visible label and shows the value", () => {
    render(<Progress value={25} label="Importing" showValue />);
    expect(screen.getByRole("progressbar", { name: "Importing" })).toBeInTheDocument();
    expect(screen.getByText("25%")).toBeInTheDocument();
  });

  it("formats the value with a custom formatter and max", () => {
    render(<Progress value={3} max={12} label="Episodes" showValue formatValue={(v, m) => `${v} of ${m}`} />);
    expect(screen.getByText("3 of 12")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "3 of 12");
  });

  it("hides the value text while indeterminate", () => {
    render(<Progress label="Syncing" showValue />);
    expect(screen.queryByText(/%/)).not.toBeInTheDocument();
  });

  it.each([
    ["primary", "bg-primary"],
    ["success", "bg-success"],
    ["warning", "bg-warning"],
    ["destructive", "bg-destructive"],
  ] as const)("renders the %s tone", (tone, cls) => {
    render(<Progress value={50} tone={tone} aria-label="x" />);
    expect(screen.getByRole("progressbar").firstElementChild).toHaveClass(cls);
  });

  it("applies size and merges className on the wrapper", () => {
    const { container } = render(<Progress value={50} size="lg" className="w-40" aria-label="x" />);
    expect(screen.getByRole("progressbar")).toHaveClass("h-4");
    expect(container.firstElementChild).toHaveClass("w-40");
  });
});
