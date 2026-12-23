import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import {
  Button,
  ConfirmDialog,
  Dialog,
  DialogBody,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "./index";

function Basic({ dismissible, size }: { dismissible?: boolean; size?: "sm" | "md" | "lg" }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Open</Button>
      </DialogTrigger>
      <DialogContent dismissible={dismissible} size={size}>
        <DialogHeader>
          <DialogTitle>Rename bundle</DialogTitle>
          <DialogDescription>Pick a name.</DialogDescription>
        </DialogHeader>
        <DialogBody>Body</DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button>Done</Button>
          </DialogClose>
        </DialogFooter>
        <DialogCloseButton />
      </DialogContent>
    </Dialog>
  );
}

describe("Dialog", () => {
  it("opens as a labelled, described modal dialog", async () => {
    const user = userEvent.setup();
    render(<Basic />);
    await user.click(screen.getByRole("button", { name: "Open" }));
    const dialog = screen.getByRole("dialog", { name: "Rename bundle" });
    expect(dialog).toHaveAccessibleDescription("Pick a name.");
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    render(<Basic />);
    const trigger = screen.getByRole("button", { name: "Open" });
    await user.click(trigger);
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it("closes from the close button", async () => {
    const user = userEvent.setup();
    render(<Basic />);
    await user.click(screen.getByRole("button", { name: "Open" }));
    await user.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("traps focus inside the dialog", async () => {
    const user = userEvent.setup();
    render(<Basic />);
    await user.click(screen.getByRole("button", { name: "Open" }));
    const dialog = screen.getByRole("dialog");
    for (let i = 0; i < 5; i++) {
      await user.tab();
      expect(dialog).toContainElement(document.activeElement as HTMLElement);
    }
  });

  it("stays open on Escape and outside click when not dismissible", async () => {
    const user = userEvent.setup();
    render(<Basic dismissible={false} />);
    await user.click(screen.getByRole("button", { name: "Open" }));
    await user.keyboard("{Escape}");
    await user.click(document.querySelector("[data-slot=dialog-overlay]")!);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("closes on overlay click by default", async () => {
    const user = userEvent.setup();
    render(<Basic />);
    await user.click(screen.getByRole("button", { name: "Open" }));
    await user.click(document.querySelector("[data-slot=dialog-overlay]")!);
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it.each([
    ["sm", "sm:max-w-sm"],
    ["md", "sm:max-w-lg"],
    ["lg", "sm:max-w-3xl"],
  ] as const)("applies the %s size", async (size, cls) => {
    const user = userEvent.setup();
    render(<Basic size={size} />);
    await user.click(screen.getByRole("button", { name: "Open" }));
    expect(screen.getByRole("dialog")).toHaveClass(cls);
  });

  it("keeps header and footer outside the scrolling body", async () => {
    const user = userEvent.setup();
    render(<Basic />);
    await user.click(screen.getByRole("button", { name: "Open" }));
    expect(screen.getByText("Body")).toHaveClass("overflow-y-auto");
    expect(screen.getByRole("dialog")).toHaveClass("flex-col");
  });
});

function Confirm(props: Partial<React.ComponentProps<typeof ConfirmDialog>>) {
  return (
    <ConfirmDialog
      trigger={
        <DialogTrigger asChild>
          <Button>Remove</Button>
        </DialogTrigger>
      }
      title="Remove bundle?"
      description="This cannot be undone."
      confirmLabel="Remove"
      onConfirm={() => {}}
      {...props}
    />
  );
}

describe("ConfirmDialog", () => {
  it("calls onConfirm and closes", async () => {
    const onConfirm = vi.fn();
    const user = userEvent.setup();
    render(<Confirm onConfirm={onConfirm} />);
    await user.click(screen.getByRole("button", { name: "Remove" }));
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Remove" }));
    expect(onConfirm).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("cancels without confirming", async () => {
    const onConfirm = vi.fn();
    const user = userEvent.setup();
    render(<Confirm onConfirm={onConfirm} />);
    await user.click(screen.getByRole("button", { name: "Remove" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("shows loading until an async confirm resolves, ignoring Escape meanwhile", async () => {
    let resolve!: () => void;
    const onConfirm = vi.fn(() => new Promise<void>((r) => (resolve = r)));
    const user = userEvent.setup();
    render(<Confirm onConfirm={onConfirm} />);
    await user.click(screen.getByRole("button", { name: "Remove" }));
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Remove" }));
    const confirm = within(screen.getByRole("dialog")).getByRole("button", { name: "Remove" });
    expect(confirm).toBeDisabled();
    expect(confirm).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
    await user.keyboard("{Escape}");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    resolve();
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("stays open and recovers when onConfirm rejects", async () => {
    const onConfirm = vi.fn().mockRejectedValue(new Error("nope"));
    const user = userEvent.setup();
    const unhandled = vi.fn();
    process.on("unhandledRejection", unhandled);
    render(<Confirm onConfirm={onConfirm} />);
    await user.click(screen.getByRole("button", { name: "Remove" }));
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Remove" }));
    await waitFor(() =>
      expect(within(screen.getByRole("dialog")).getByRole("button", { name: "Remove" })).toBeEnabled(),
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    process.off("unhandledRejection", unhandled);
  });

  it("ignores Escape and overlay clicks for destructive tone", async () => {
    const user = userEvent.setup();
    render(<Confirm tone="destructive" />);
    await user.click(screen.getByRole("button", { name: "Remove" }));
    await user.keyboard("{Escape}");
    await user.click(document.querySelector("[data-slot=dialog-overlay]")!);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("uses a hold-to-confirm control when requested", async () => {
    const onConfirm = vi.fn();
    const user = userEvent.setup();
    render(<Confirm tone="destructive" holdToConfirm holdDuration={100} onConfirm={onConfirm} />);
    await user.click(screen.getByRole("button", { name: "Remove" }));
    const hold = within(screen.getByRole("dialog")).getByRole("button", { name: "Remove" });
    expect(hold).toHaveAccessibleDescription("Hold to confirm");
    await user.click(hold);
    expect(onConfirm).not.toHaveBeenCalled();
    await user.pointer({ keys: "[MouseLeft>]", target: hold });
    await waitFor(() => expect(onConfirm).toHaveBeenCalledOnce());
  });

  it("supports controlled open state", async () => {
    const onOpenChange = vi.fn();
    const user = userEvent.setup();
    render(<Confirm open onOpenChange={onOpenChange} />);
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("returns focus to the button that opened it when there is no trigger", async () => {
    function Controlled() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button onClick={() => setOpen(true)}>Restart selected</button>
          <Confirm trigger={undefined} open={open} onOpenChange={setOpen} />
        </>
      );
    }
    const user = userEvent.setup();
    render(<Controlled />);
    await user.click(screen.getByRole("button", { name: "Restart selected" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Restart selected" })).toHaveFocus());
  });
});
