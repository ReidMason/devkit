import { render, screen } from "@testing-library/react";
import { Button, HoldToDelete, Toggle } from "./index";

const offsetRing = ["focus-visible:ring-2", "focus-visible:ring-offset-2", "focus-visible:ring-offset-background"];

describe("focus ring", () => {
  const variants = ["primary", "secondary", "tertiary", "destructive", "outline", "ghost", "link"] as const;

  it.each(variants)("is offset from the %s Button so it stays visible", (variant) => {
    render(<Button variant={variant}>Go</Button>);
    expect(screen.getByRole("button")).toHaveClass(...offsetRing);
  });

  it("is offset from the Toggle", () => {
    render(<Toggle aria-label="t" />);
    expect(screen.getByRole("switch")).toHaveClass(...offsetRing);
  });

  it("is offset from HoldToDelete", () => {
    render(<HoldToDelete onComplete={() => {}}>Delete</HoldToDelete>);
    expect(screen.getByRole("button")).toHaveClass(...offsetRing);
  });
});
