import { render } from "@testing-library/react";
import { Skeleton, SkeletonAvatar, SkeletonText } from "./index";

describe("Skeleton", () => {
  it("is decorative and merges className", () => {
    const { container } = render(<Skeleton className="h-20" />);
    const el = container.firstElementChild;
    expect(el).toHaveAttribute("aria-hidden", "true");
    expect(el).toHaveClass("h-20");
    expect(el).not.toHaveClass("h-4");
  });

  it("only runs the shimmer when motion is safe", () => {
    const { container } = render(<Skeleton />);
    expect(container.firstElementChild?.className).toContain("motion-safe:before:animate-[skeleton-shimmer");
    expect(container.firstElementChild?.className).not.toMatch(/(^| )before:animate/);
  });

  it("forwards native props", () => {
    const { container } = render(<Skeleton data-testid="s" />);
    expect(container.querySelector("[data-testid=s]")).toBeInTheDocument();
  });
});

describe("SkeletonText", () => {
  it("renders the requested number of lines with a shorter last line", () => {
    const { container } = render(<SkeletonText lines={4} />);
    const lines = container.querySelectorAll("[data-skeleton]");
    expect(lines).toHaveLength(4);
    expect(lines[3]).toHaveClass("w-3/5");
    expect(lines[0]).not.toHaveClass("w-3/5");
  });

  it("keeps a single line full width", () => {
    const { container } = render(<SkeletonText lines={1} />);
    expect(container.querySelector("[data-skeleton]")).not.toHaveClass("w-3/5");
  });
});

describe("SkeletonAvatar", () => {
  it.each([
    ["sm", "size-8"],
    ["md", "size-10"],
    ["lg", "size-14"],
  ] as const)("renders a round %s avatar", (size, cls) => {
    const { container } = render(<SkeletonAvatar size={size} />);
    expect(container.firstElementChild).toHaveClass(cls, "rounded-full");
  });
});
