import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "./index";

describe("Button", () => {
  it("renders its children as a button", () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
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

  const variantClass = {
    primary: "bg-primary",
    secondary: "bg-secondary",
    tertiary: "bg-tertiary",
    destructive: "bg-destructive",
    outline: "border-input",
    ghost: "hover:bg-accent",
    link: "underline-offset-4",
  } as const;

  it.each(Object.entries(variantClass))("renders the %s variant", (variant, expected) => {
    render(<Button variant={variant as keyof typeof variantClass}>Go</Button>);
    expect(screen.getByRole("button")).toHaveClass(expected);
  });

  const sizeClass = { sm: "h-8", md: "h-9", lg: "h-10", icon: "size-9" } as const;

  it.each(Object.entries(sizeClass))("renders the %s size", (size, expected) => {
    render(<Button size={size as keyof typeof sizeClass}>Go</Button>);
    expect(screen.getByRole("button")).toHaveClass(expected);
  });

  it("defaults to primary and md", () => {
    render(<Button>Go</Button>);
    expect(screen.getByRole("button")).toHaveClass("bg-primary", "h-9");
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
});
