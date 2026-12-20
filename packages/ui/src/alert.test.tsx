import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Alert, Banner } from "./alert";

describe.each([
  ["Alert", Alert],
  ["Banner", Banner],
])("%s", (_name, Component) => {
  it.each([
    ["destructive", "alert"],
    ["warning", "alert"],
    ["info", "status"],
    ["success", "status"],
  ] as const)("announces %s as %s", (variant, role) => {
    render(<Component variant={variant} title="Heads up">Body</Component>);
    expect(screen.getByRole(role)).toHaveTextContent("Heads upBody");
  });

  it("defaults to info", () => {
    render(<Component>Body</Component>);
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("allows the role to be overridden and passes native props through", () => {
    render(<Component role="note" data-testid="x" className="custom">Body</Component>);
    expect(screen.getByRole("note")).toHaveClass("custom");
  });

  it("hides the decorative icon from assistive tech", () => {
    render(<Component>Body</Component>);
    expect(screen.getByRole("status").querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("renders no dismiss button unless onDismiss is given", () => {
    render(<Component>Body</Component>);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("dismisses by click and by keyboard", async () => {
    const user = userEvent.setup({ delay: null });
    const onDismiss = vi.fn();
    render(<Component onDismiss={onDismiss}>Body</Component>);
    const button = screen.getByRole("button", { name: "Dismiss" });
    await user.click(button);
    expect(button).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onDismiss).toHaveBeenCalledTimes(3);
  });

  it("labels the dismiss button as configured", () => {
    render(<Component onDismiss={() => {}} dismissLabel="Close notice">Body</Component>);
    expect(screen.getByRole("button", { name: "Close notice" })).toBeInTheDocument();
  });

  it("renders the action slot in tab order before dismiss", async () => {
    const user = userEvent.setup({ delay: null });
    render(
      <Component action={<button>Retry</button>} onDismiss={() => {}}>
        Body
      </Component>,
    );
    await user.tab();
    expect(screen.getByRole("button", { name: "Retry" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Dismiss" })).toHaveFocus();
  });
});

describe("Banner layout", () => {
  it("is square and full bleed unlike Alert", () => {
    render(
      <>
        <Alert data-testid="alert">A</Alert>
        <Banner data-testid="banner">B</Banner>
      </>,
    );
    expect(screen.getByTestId("alert")).toHaveClass("rounded-md");
    expect(screen.getByTestId("banner")).toHaveClass("rounded-none", "border-x-0");
  });
});
