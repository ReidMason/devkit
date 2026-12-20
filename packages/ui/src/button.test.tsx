import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { Button } from "./index";

type Variant = NonNullable<ComponentProps<typeof Button>["variant"]>;
type Size = NonNullable<ComponentProps<typeof Button>["size"]>;

describe("Button", () => {
  it("renders its children as a button", () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
  });

  it("does not submit a surrounding form by default", async () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button>Save</Button>
      </form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("passes native props through", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick} type="submit">Save</Button>);
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toHaveAttribute("type", "submit");
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("does not fire when disabled", async () => {
    const onClick = vi.fn();
    render(<Button disabled onClick={onClick}>Save</Button>);
    await userEvent.click(screen.getByRole("button"));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("lets a passed className override built-in classes", () => {
    render(<Button className="px-10">Save</Button>);
    const button = screen.getByRole("button");
    expect(button).toHaveClass("px-10");
    expect(button).not.toHaveClass("px-4");
  });

  it("forwards ref as a plain prop", () => {
    const ref = { current: null as HTMLButtonElement | null };
    render(<Button ref={ref}>Save</Button>);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  const variantCases: [Variant, string][] = [
    ["primary", "bg-primary"],
    ["secondary", "bg-secondary"],
    ["tertiary", "bg-tertiary"],
    ["destructive", "bg-destructive"],
    ["outline", "border-input"],
    ["ghost", "hover:bg-accent"],
    ["link", "underline-offset-4"],
  ];

  it.each(variantCases)("renders the %s variant", (variant, expected) => {
    render(<Button variant={variant}>Go</Button>);
    expect(screen.getByRole("button")).toHaveClass(expected);
  });

  const sizeCases: [Size, string][] = [
    ["sm", "h-8"],
    ["md", "h-10"],
    ["lg", "h-12"],
    ["icon", "size-10"],
  ];

  it("uses larger text on lg only", () => {
    const { rerender } = render(<Button size="lg">Go</Button>);
    expect(screen.getByRole("button")).toHaveClass("text-base");
    rerender(<Button size="md">Go</Button>);
    expect(screen.getByRole("button")).not.toHaveClass("text-base");
  });

  it.each(sizeCases)("renders the %s size", (size, expected) => {
    render(<Button size={size}>Go</Button>);
    expect(screen.getByRole("button")).toHaveClass(expected);
  });

  it("defaults to primary and md", () => {
    render(<Button>Go</Button>);
    expect(screen.getByRole("button")).toHaveClass("bg-primary", "h-10");
  });

  it("renders the child element with button styling when asChild", () => {
    render(
      <Button asChild variant="secondary">
        <a href="/home">Home</a>
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Home" });
    expect(link).toHaveAttribute("href", "/home");
    expect(link).toHaveClass("bg-secondary");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("shows the not-allowed cursor when disabled", () => {
    render(<Button disabled>Go</Button>);
    expect(screen.getByRole("button")).toHaveClass("disabled:cursor-not-allowed");
  });

  const pressedCases: [Variant, string][] = [
    ["primary", "active:bg-primary/80"],
    ["secondary", "active:bg-secondary/70"],
    ["tertiary", "active:bg-tertiary/80"],
    ["destructive", "active:bg-destructive/80"],
    ["outline", "active:bg-accent-foreground/15"],
    ["ghost", "active:bg-accent-foreground/15"],
  ];

  it.each(pressedCases)("goes a step deeper than hover when pressed on %s", (variant, expected) => {
    render(<Button variant={variant}>Go</Button>);
    expect(screen.getByRole("button")).toHaveClass(expected);
  });

  describe("loading", () => {
    it("disables the button and marks it busy", async () => {
      const onClick = vi.fn();
      render(<Button loading onClick={onClick}>Save</Button>);
      const button = screen.getByRole("button", { name: "Save" });
      expect(button).toBeDisabled();
      expect(button).toHaveAttribute("aria-busy", "true");
      await userEvent.click(button);
      expect(onClick).not.toHaveBeenCalled();
    });

    it("shows a hidden spinner and keeps the label in place so width is stable", () => {
      render(<Button loading>Save</Button>);
      const button = screen.getByRole("button");
      expect(button.querySelector("[data-spinner][aria-hidden]")).toBeInTheDocument();
      expect(screen.getByText("Save")).toHaveClass("opacity-0");
    });

    it("shows no spinner and is not busy by default", () => {
      render(<Button>Save</Button>);
      const button = screen.getByRole("button");
      expect(button.querySelector("[data-spinner]")).not.toBeInTheDocument();
      expect(button).not.toHaveAttribute("aria-busy");
      expect(button).toBeEnabled();
    });

    it("stays disabled when loading ends if disabled is set", () => {
      const { rerender } = render(<Button loading disabled>Save</Button>);
      rerender(<Button disabled>Save</Button>);
      expect(screen.getByRole("button")).toBeDisabled();
    });
  });
});
