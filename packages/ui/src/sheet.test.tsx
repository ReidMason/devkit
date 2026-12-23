import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  type SheetContentProps,
} from "./sheet";

function Example({ onOpenChange, ...content }: Partial<SheetContentProps> & { onOpenChange?: (o: boolean) => void }) {
  return (
    <Sheet onOpenChange={onOpenChange}>
      <SheetTrigger>Open settings</SheetTrigger>
      <SheetContent {...content}>
        <SheetHeader>
          <SheetTitle>Settings</SheetTitle>
          <SheetDescription>Tune the dashboard.</SheetDescription>
        </SheetHeader>
        <SheetBody>
          <input aria-label="Name" />
        </SheetBody>
        <SheetFooter>
          <SheetClose>Cancel</SheetClose>
          <button type="button">Save</button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

function setup(ui = <Example />) {
  const user = userEvent.setup({ delay: null });
  render(ui);
  return { user };
}

describe("Sheet", () => {
  it("opens as a named, described dialog and moves focus inside", async () => {
    const { user } = setup();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Open settings" }));
    const dialog = screen.getByRole("dialog", { name: "Settings" });
    expect(dialog).toHaveAccessibleDescription("Tune the dashboard.");
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
  });

  it("closes with Escape and returns focus to the trigger", async () => {
    const onOpenChange = vi.fn();
    const { user } = setup(<Example onOpenChange={onOpenChange} />);
    const trigger = screen.getByRole("button", { name: "Open settings" });
    await user.click(trigger);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(trigger).toHaveFocus();
  });

  it("closes from the close button, a SheetClose and the overlay", async () => {
    const { user } = setup();
    const trigger = screen.getByRole("button", { name: "Open settings" });
    await user.click(trigger);
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.click(trigger);
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.click(trigger);
    await user.click(document.querySelector("[data-slot=sheet-overlay]") as HTMLElement);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("can hide the close button", async () => {
    const { user } = setup(<Example showCloseButton={false} />);
    await user.click(screen.getByRole("button", { name: "Open settings" }));
    expect(screen.queryByRole("button", { name: "Close" })).not.toBeInTheDocument();
  });

  it("traps tab focus inside the sheet", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "Open settings" }));
    const dialog = screen.getByRole("dialog");
    for (let i = 0; i < 8; i++) {
      await user.tab();
      expect(dialog).toContainElement(document.activeElement as HTMLElement);
    }
  });

  it.each(["right", "left", "top", "bottom"] as const)("exposes side=%s", async (side) => {
    const { user } = setup(<Example side={side} />);
    await user.click(screen.getByRole("button", { name: "Open settings" }));
    expect(screen.getByRole("dialog")).toHaveAttribute("data-side", side);
  });

  it("defaults to the right side and shows a drag handle only on the bottom", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "Open settings" }));
    expect(screen.getByRole("dialog")).toHaveAttribute("data-side", "right");
    expect(document.querySelector("[data-slot=sheet-handle]")).toBeNull();
  });

  it("renders a decorative drag handle on the bottom sheet", async () => {
    const { user } = setup(<Example side="bottom" />);
    await user.click(screen.getByRole("button", { name: "Open settings" }));
    const handle = document.querySelector("[data-slot=sheet-handle]");
    expect(handle).toHaveAttribute("aria-hidden", "true");
  });

  it("applies size and merges className", async () => {
    const { user } = setup(<Example size="sm" className="custom" />);
    await user.click(screen.getByRole("button", { name: "Open settings" }));
    expect(screen.getByRole("dialog")).toHaveClass("sm:max-w-xs", "custom");
  });

  it("supports controlled open state", async () => {
    function Controlled() {
      const [open, setOpen] = useState(true);
      return (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent>
            <SheetTitle>Controlled</SheetTitle>
            <SheetDescription>Body</SheetDescription>
          </SheetContent>
        </Sheet>
      );
    }
    const { user } = setup(<Controlled />);
    expect(screen.getByRole("dialog", { name: "Controlled" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("returns focus to the button that opened it when there is no SheetTrigger", async () => {
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button onClick={() => setOpen(true)}>View billing</button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetContent>
              <SheetTitle>billing</SheetTitle>
              <SheetDescription>Owned by Sam</SheetDescription>
              <input aria-label="Region" autoFocus />
            </SheetContent>
          </Sheet>
        </>
      );
    }
    const { user } = setup(<Controlled />);
    await user.click(screen.getByRole("button", { name: "View billing" }));
    expect(screen.getByRole("textbox", { name: "Region" })).toHaveFocus();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.getByRole("button", { name: "View billing" })).toHaveFocus());
  });
});
