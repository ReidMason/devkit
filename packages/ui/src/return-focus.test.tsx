import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  Sheet,
  SheetContent,
  SheetTitle,
} from "./index";

const overlays = [
  ["Dialog", Dialog, DialogContent, DialogTitle],
  ["Sheet", Sheet, SheetContent, SheetTitle],
] as const;

const afterFocusReturns = () => new Promise((resolve) => setTimeout(resolve, 20));

describe.each(overlays)("focus after a %s closes", (_name, Root, Content, Title) => {
  function Beside() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <button onClick={() => setOpen(true)}>Open</button>
        <input aria-label="Outside" />
        <Root modal={false} open={open} onOpenChange={setOpen}>
          <Content aria-describedby={undefined}>
            <Title>Details</Title>
          </Content>
        </Root>
      </>
    );
  }

  it("stays on the field outside that was clicked to close it", async () => {
    const user = userEvent.setup();
    render(<Beside />);
    await user.click(screen.getByRole("button", { name: "Open" }));
    await user.click(screen.getByRole("textbox", { name: "Outside" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await afterFocusReturns();
    expect(screen.getByRole("textbox", { name: "Outside" })).toHaveFocus();
  });

  it("returns to the opener on Escape when it is not modal", async () => {
    const user = userEvent.setup();
    render(<Beside />);
    await user.click(screen.getByRole("button", { name: "Open" }));
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.getByRole("button", { name: "Open" })).toHaveFocus());
  });

  function FromMenu(props: { id?: string }) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <DropdownMenu>
          <DropdownMenuTrigger {...props}>Actions</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onSelect={() => setOpen(true)}>Rename</DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem onSelect={() => setOpen(true)}>Archive</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuContent>
        </DropdownMenu>
        <Root open={open} onOpenChange={setOpen}>
          <Content aria-describedby={undefined}>
            <Title>Details</Title>
          </Content>
        </Root>
      </>
    );
  }

  it.each([
    ["a menu item", ["{ArrowDown}", "{Enter}"], {}],
    ["a submenu item", ["{ArrowDown}", "{ArrowDown}", "{ArrowRight}", "{Enter}"], {}],
    ["an item of a menu whose trigger has its own id", ["{ArrowDown}", "{Enter}"], { id: "actions" }],
  ])("returns to the menu's trigger when %s opened it", async (_from, keys, props) => {
    const user = userEvent.setup();
    render(<FromMenu {...props} />);
    screen.getByRole("button", { name: "Actions" }).focus();
    for (const key of keys) {
      await user.keyboard(key);
      await afterFocusReturns();
    }
    expect(screen.getByRole("dialog", { name: "Details" })).toBeInTheDocument();
    await afterFocusReturns();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await afterFocusReturns();
    expect(screen.getByRole("button", { name: "Actions" })).toHaveFocus();
  });
});
