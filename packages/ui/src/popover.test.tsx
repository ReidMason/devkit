import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "./popover";

function Example({ onOpenChange, arrow }: { onOpenChange?: (o: boolean) => void; arrow?: boolean }) {
  return (
    <>
      <Popover onOpenChange={onOpenChange}>
        <PopoverTrigger>Schedule</PopoverTrigger>
        <PopoverContent aria-label="Sync schedule" arrow={arrow} className="custom">
          <label>
            Every
            <input type="number" />
          </label>
          <PopoverClose>Done</PopoverClose>
        </PopoverContent>
      </Popover>
      <button>Outside</button>
    </>
  );
}

function setup(ui = <Example />) {
  const user = userEvent.setup({ delay: null });
  render(ui);
  return { user, trigger: screen.getByRole("button", { name: "Schedule" }) };
}

describe("Popover", () => {
  it("opens on click as a dialog and wires aria-expanded", async () => {
    const { user, trigger } = setup();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await user.click(trigger);
    expect(screen.getByRole("dialog", { name: "Sync schedule" })).toHaveClass("custom");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });

  it("opens with the keyboard and moves focus inside", async () => {
    const { user, trigger } = setup();
    trigger.focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("spinbutton")).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Done" })).toHaveFocus();
  });

  it("closes with Escape and returns focus to the trigger", async () => {
    const { user, trigger } = setup();
    await user.click(trigger);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("closes on outside click and reports changes", async () => {
    const onOpenChange = vi.fn();
    const { user, trigger } = setup(<Example onOpenChange={onOpenChange} />);
    await user.click(trigger);
    await user.click(screen.getByRole("button", { name: "Outside" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
  });

  it("closes from PopoverClose", async () => {
    const { user, trigger } = setup();
    await user.click(trigger);
    await user.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("renders an arrow only when asked", async () => {
    const { user, trigger } = setup(<Example arrow />);
    await user.click(trigger);
    expect(screen.getByRole("dialog").querySelector("svg")).toBeInTheDocument();
  });

  it("omits the arrow by default", async () => {
    const { user, trigger } = setup();
    await user.click(trigger);
    expect(screen.getByRole("dialog").querySelector("svg")).not.toBeInTheDocument();
  });
});
