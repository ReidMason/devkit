import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Badge } from "./badge";
import { StatusDot } from "./status-dot";

describe("Badge", () => {
  it("renders its content and forwards native props", () => {
    render(<Badge data-testid="b" className="extra">Synced</Badge>);
    const badge = screen.getByTestId("b");
    expect(badge).toHaveTextContent("Synced");
    expect(badge).toHaveClass("extra");
  });

  it("is not interactive without onRemove", () => {
    render(<Badge>Synced</Badge>);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("hides the leading dot from assistive tech", () => {
    const { container } = render(<Badge dot>Live</Badge>);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(container.querySelector("[aria-hidden]")).not.toBeNull();
  });

  it("still renders the deprecated icon, hidden from assistive tech", () => {
    render(<Badge icon={<svg data-testid="i" />}>Synced</Badge>);
    expect(screen.getByTestId("i").parentElement).toHaveAttribute("aria-hidden", "true");
  });

  it("pulses the dot of a destructive badge, motion-safe", () => {
    const { container } = render(<Badge dot variant="destructive">Down</Badge>);
    expect(container.querySelector("[data-pulse]")).toHaveClass("motion-safe:animate-ping");
  });

  it("keeps the dot still for non-destructive badges", () => {
    const { container } = render(<Badge dot variant="success">Up</Badge>);
    expect(container.querySelector("[data-pulse]")).toBeNull();
  });

  it("does not pulse without a dot", () => {
    const { container } = render(<Badge variant="destructive">Down</Badge>);
    expect(container.querySelector("[data-pulse]")).toBeNull();
  });

  it("removes with a click on a named button", async () => {
    const onRemove = vi.fn();
    const user = userEvent.setup({ delay: null });
    render(<Badge onRemove={onRemove}>design</Badge>);
    await user.click(screen.getByRole("button", { name: "Remove design" }));
    expect(onRemove).toHaveBeenCalledOnce();
  });

  it("removes from the keyboard", async () => {
    const onRemove = vi.fn();
    const user = userEvent.setup({ delay: null });
    render(<Badge onRemove={onRemove}>design</Badge>);
    await user.tab();
    expect(screen.getByRole("button")).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onRemove).toHaveBeenCalledTimes(2);
  });

  it("uses a custom remove label", () => {
    render(<Badge onRemove={() => {}} removeLabel="Delete tag">design</Badge>);
    expect(screen.getByRole("button", { name: "Delete tag design" })).toBeInTheDocument();
  });

  it("does not submit a surrounding form when removed", async () => {
    const onSubmit = vi.fn((e: { preventDefault: () => void }) => e.preventDefault());
    const user = userEvent.setup({ delay: null });
    render(
      <form onSubmit={onSubmit}>
        <Badge onRemove={() => {}}>design</Badge>
      </form>,
    );
    await user.click(screen.getByRole("button"));
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe("StatusDot", () => {
  it("is hidden from assistive tech when paired with text", () => {
    const { container } = render(<><StatusDot /> Online</>);
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("exposes an image role when labelled", () => {
    render(<StatusDot variant="success" aria-label="Online" />);
    expect(screen.getByRole("img", { name: "Online" })).toBeInTheDocument();
  });

  it("renders a pulse only when asked", () => {
    const { container, rerender } = render(<StatusDot />);
    expect(container.querySelector("[data-pulse]")).toBeNull();
    rerender(<StatusDot pulse />);
    expect(container.querySelector("[data-pulse]")).toHaveClass("motion-safe:animate-ping");
  });
});
