import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Tooltip, TooltipProvider } from "./tooltip";

function setup(ui: React.ReactNode) {
  const user = userEvent.setup({ delay: null });
  render(<TooltipProvider delayDuration={0}>{ui}</TooltipProvider>);
  return user;
}

describe("Tooltip", () => {
  it("shows on hover and describes the trigger", async () => {
    const user = setup(
      <Tooltip content="Copy link">
        <button>Copy</button>
      </Tooltip>,
    );
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    await user.hover(screen.getByRole("button", { name: "Copy" }));
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Copy link");
    expect(screen.getByRole("button")).toHaveAccessibleDescription("Copy link");
  });

  it("shows on keyboard focus and closes with Escape", async () => {
    const user = setup(
      <Tooltip content="Copy link">
        <button>Copy</button>
      </Tooltip>,
    );
    await user.tab();
    expect(await screen.findByRole("tooltip")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("hides when focus leaves the trigger", async () => {
    const user = setup(
      <>
        <Tooltip content="Copy link">
          <button>Copy</button>
        </Tooltip>
        <button>Other</button>
      </>,
    );
    await user.tab();
    await screen.findByRole("tooltip");
    await user.tab();
    await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument());
  });

  it("respects the delay", async () => {
    const user = userEvent.setup({ delay: null });
    render(
      <TooltipProvider>
        <Tooltip content="Slow" delay={400}>
          <button>Go</button>
        </Tooltip>
      </TooltipProvider>,
    );
    await user.hover(screen.getByRole("button"));
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    expect(await screen.findByRole("tooltip", undefined, { timeout: 1500 })).toBeInTheDocument();
  });

  it("supports a focusable wrapper around a disabled button", async () => {
    const user = setup(
      <Tooltip content="Save is unavailable while offline">
        <span tabIndex={0}>
          <button disabled>Save</button>
        </span>
      </Tooltip>,
    );
    await user.tab();
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Save is unavailable");
  });

  it("can be opened by default and merges className", () => {
    setup(
      <Tooltip content="Hi" defaultOpen className="custom" side="bottom">
        <button>Hi</button>
      </Tooltip>,
    );
    const content = document.querySelector("[data-radix-popper-content-wrapper] > [data-side]");
    expect(content).toHaveClass("custom");
    expect(content).toHaveAttribute("data-side", "bottom");
  });
});
