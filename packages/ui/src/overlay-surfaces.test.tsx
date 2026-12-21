import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "./dialog";
import { overlaySurface } from "./overlay";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "./sheet";

describe("overlays in dark mode", () => {
  it("shadows menus, popovers and toasts with black, not the near-white foreground", () => {
    expect(overlaySurface).not.toContain("var(--foreground)");
  });

  it("shadows sheets with black, not the near-white foreground", async () => {
    const user = userEvent.setup({ delay: null });
    render(
      <Sheet>
        <SheetTrigger>Open</SheetTrigger>
        <SheetContent>
          <SheetTitle>Settings</SheetTitle>
          <SheetDescription>Tune.</SheetDescription>
        </SheetContent>
      </Sheet>,
    );
    await user.click(screen.getByRole("button", { name: "Open" }));
    expect(screen.getByRole("dialog").className).not.toContain("var(--foreground)");
  });

  it("dims the page behind a dialog with a black scrim, not a foreground wash", async () => {
    const user = userEvent.setup({ delay: null });
    render(
      <Dialog>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <DialogTitle>Rename</DialogTitle>
          <DialogDescription>Pick a name.</DialogDescription>
        </DialogContent>
      </Dialog>,
    );
    await user.click(screen.getByRole("button", { name: "Open" }));
    const scrim = document.body.querySelector("[data-state='open'].fixed.inset-0");
    expect(scrim).not.toBeNull();
    expect(scrim!.className).not.toMatch(/bg-foreground/);
  });
});
