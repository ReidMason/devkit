import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HoldToDelete } from "./index";

function setup(props: Partial<React.ComponentProps<typeof HoldToDelete>> = {}) {
  const onComplete = vi.fn();
  const user = userEvent.setup({ delay: null });
  render(
    <HoldToDelete onComplete={onComplete} {...props}>
      Delete
    </HoldToDelete>,
  );
  return { onComplete, user, button: screen.getByRole("button", { name: "Delete" }) };
}

describe("HoldToDelete", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // lets Testing Library's async wrapper detect fake timers under vitest
    vi.stubGlobal("jest", { advanceTimersByTime: vi.advanceTimersByTime });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("parks the idle fill past the edge so fractional pixel widths leave no sliver", () => {
    const { button } = setup();
    const fill = button.querySelector<HTMLElement>("[aria-hidden].absolute")!;
    expect(fill.className).toContain("-translate-x-[101%]");
  });

  it("completes once the pointer is held for the full duration", async () => {
    const { onComplete, user, button } = setup({ holdDuration: 1000 });
    await user.pointer({ keys: "[MouseLeft>]", target: button });
    act(() => vi.advanceTimersByTime(999));
    expect(onComplete).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onComplete).toHaveBeenCalledOnce();
  });

  it("does not complete when released before the duration", async () => {
    const { onComplete, user, button } = setup({ holdDuration: 1000 });
    await user.pointer({ keys: "[MouseLeft>]", target: button });
    act(() => vi.advanceTimersByTime(500));
    await user.pointer({ keys: "[/MouseLeft]" });
    act(() => vi.advanceTimersByTime(5000));
    expect(onComplete).not.toHaveBeenCalled();
  });

  it.each(["Space", "Enter"])("completes when %s is held for the full duration", async (key) => {
    const { onComplete, user, button } = setup({ holdDuration: 1000 });
    button.focus();
    await user.keyboard(`[${key}>]`);
    act(() => vi.advanceTimersByTime(1000));
    expect(onComplete).toHaveBeenCalledOnce();
  });

  it("does not complete when the key is released early", async () => {
    const { onComplete, user, button } = setup({ holdDuration: 1000 });
    button.focus();
    await user.keyboard("{Enter>}");
    act(() => vi.advanceTimersByTime(500));
    await user.keyboard("{/Enter}");
    act(() => vi.advanceTimersByTime(5000));
    expect(onComplete).not.toHaveBeenCalled();
  });

  it("does not complete when focus is lost mid-hold", async () => {
    const { onComplete, user, button } = setup({ holdDuration: 1000 });
    button.focus();
    await user.keyboard("{Enter>}");
    act(() => vi.advanceTimersByTime(500));
    act(() => button.blur());
    act(() => vi.advanceTimersByTime(5000));
    expect(onComplete).not.toHaveBeenCalled();
  });

  it("keeps keyboard focus after completing", async () => {
    const { user, button } = setup({ holdDuration: 1000 });
    button.focus();
    await user.keyboard("[Enter>]");
    act(() => vi.advanceTimersByTime(1000));
    await user.keyboard("[/Enter]");
    expect(button).toHaveFocus();
    expect(button).toHaveAttribute("aria-disabled", "true");
  });

  it("cannot complete again after completing", async () => {
    const { onComplete, user, button } = setup({ holdDuration: 1000 });
    await user.pointer({ keys: "[MouseLeft>]", target: button });
    act(() => vi.advanceTimersByTime(1000));
    await user.pointer({ keys: "[/MouseLeft]" });
    await user.pointer({ keys: "[MouseLeft>]", target: button });
    act(() => vi.advanceTimersByTime(5000));
    expect(onComplete).toHaveBeenCalledOnce();
  });

  it("does not start when disabled", async () => {
    const { onComplete, user, button } = setup({ holdDuration: 1000, disabled: true });
    await user.pointer({ keys: "[MouseLeft>]", target: button });
    act(() => vi.advanceTimersByTime(5000));
    expect(onComplete).not.toHaveBeenCalled();
  });

  it("ignores non-primary mouse buttons", async () => {
    const { onComplete, user, button } = setup({ holdDuration: 1000 });
    await user.pointer({ keys: "[MouseRight>]", target: button });
    act(() => vi.advanceTimersByTime(5000));
    expect(onComplete).not.toHaveBeenCalled();
  });

  it("keeps holding when an unrelated key is released", async () => {
    const { onComplete, user, button } = setup({ holdDuration: 1000 });
    button.focus();
    await user.keyboard("[Enter>]");
    await user.keyboard("[ShiftLeft]");
    act(() => vi.advanceTimersByTime(1000));
    expect(onComplete).toHaveBeenCalledOnce();
  });

  it("shows a pointer cursor", () => {
    const { button } = setup();
    expect(button).toHaveClass("cursor-pointer");
  });

  it("matches the Button size scale, md by default", () => {
    expect(setup().button).toHaveClass("h-10");
    cleanup();
    expect(setup({ size: "sm" }).button).toHaveClass("h-8");
    cleanup();
    expect(setup({ size: "lg" }).button).toHaveClass("h-12");
  });

  it("trembles while held only when tremor is on", async () => {
    const on = setup({ tremor: true });
    await on.user.pointer({ keys: "[MouseLeft>]", target: on.button });
    expect(on.button.className).toContain("hold-tremor");
    cleanup();
    const off = setup();
    await off.user.pointer({ keys: "[MouseLeft>]", target: off.button });
    expect(off.button.className).not.toContain("hold-tremor");
  });
});

describe("HoldToDelete hint", () => {
  it("describes the button with a visually hidden default hint", () => {
    render(<HoldToDelete onComplete={() => {}}>Delete</HoldToDelete>);
    expect(screen.getByRole("button", { name: "Delete" })).toHaveAccessibleDescription("Hold to confirm");
    expect(screen.getByText("Hold to confirm")).toHaveClass("sr-only");
  });

  it("uses a custom hint", () => {
    render(
      <HoldToDelete onComplete={() => {}} hint="Mantén pulsado">
        Eliminar
      </HoldToDelete>,
    );
    expect(screen.getByRole("button", { name: "Eliminar" })).toHaveAccessibleDescription("Mantén pulsado");
  });

  it("keeps a caller-supplied aria-describedby alongside the hint", () => {
    render(
      <>
        <p id="extra">Cannot be undone</p>
        <HoldToDelete onComplete={() => {}} aria-describedby="extra">
          Delete
        </HoldToDelete>
      </>,
    );
    expect(screen.getByRole("button", { name: "Delete" })).toHaveAccessibleDescription("Cannot be undone Hold to confirm");
  });
});

describe("HoldToDelete holdingLabel", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("jest", { advanceTimersByTime: vi.advanceTimersByTime });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  const shown = (els: HTMLElement[]) => els.every((el) => !el.className.includes("opacity-0"));
  const hidden = (els: HTMLElement[]) => els.every((el) => el.className.includes("opacity-0"));

  it("keeps the holding label hidden at rest and the resting label shown", () => {
    setup();
    expect(hidden(screen.getAllByText("Release to cancel"))).toBe(true);
    expect(shown(screen.getAllByText("Delete"))).toBe(true);
  });

  it("swaps to the holding label in both the base and inverted layers during a pointer hold", async () => {
    const { user, button } = setup({ holdDuration: 1000 });
    await user.pointer({ keys: "[MouseLeft>]", target: button });
    const holding = screen.getAllByText("Release to cancel");
    expect(holding).toHaveLength(2);
    expect(shown(holding)).toBe(true);
    const resting = screen.getAllByText("Delete").filter((el) => !el.closest("[aria-hidden]"));
    expect(hidden(resting)).toBe(true);
  });

  it("swaps to the holding label during a keyboard hold and back on release", async () => {
    const { user, button } = setup({ holdDuration: 1000 });
    button.focus();
    await user.keyboard("[Space>]");
    expect(shown(screen.getAllByText("Release to cancel"))).toBe(true);
    await user.keyboard("[/Space]");
    expect(hidden(screen.getAllByText("Release to cancel"))).toBe(true);
  });

  it("returns to the resting label once completed", async () => {
    const { user, button } = setup({ holdDuration: 1000 });
    await user.pointer({ keys: "[MouseLeft>]", target: button });
    act(() => vi.advanceTimersByTime(1000));
    expect(hidden(screen.getAllByText("Release to cancel"))).toBe(true);
  });

  it("uses a custom holding label", async () => {
    const { user, button } = setup({ holdingLabel: "Suelta para cancelar" });
    await user.pointer({ keys: "[MouseLeft>]", target: button });
    expect(shown(screen.getAllByText("Suelta para cancelar"))).toBe(true);
  });

  it("keeps the accessible name and hint stable while holding", async () => {
    const { user, button } = setup();
    await user.pointer({ keys: "[MouseLeft>]", target: button });
    expect(screen.getByRole("button", { name: "Delete" })).toHaveAccessibleDescription("Hold to confirm");
  });
});
