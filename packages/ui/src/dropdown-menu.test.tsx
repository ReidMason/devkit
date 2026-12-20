import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { Button } from "./button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuItemIcon,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./dropdown-menu";

beforeAll(() => {
  Element.prototype.hasPointerCapture ??= () => false;
  Element.prototype.setPointerCapture ??= () => {};
  Element.prototype.releasePointerCapture ??= () => {};
  Element.prototype.scrollIntoView ??= () => {};
});

function Actions({ onEdit = () => {}, onDelete = () => {} }: { onEdit?: () => void; onDelete?: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="icon" variant="secondary" aria-label="Row actions">
          ⋮
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Snippet</DropdownMenuLabel>
        <DropdownMenuGroup>
          <DropdownMenuItem onSelect={onEdit}>
            <DropdownMenuItemIcon>
              <svg />
            </DropdownMenuItemIcon>
            Edit
            <DropdownMenuShortcut>⌘E</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>Duplicate</DropdownMenuItem>
          <DropdownMenuItem disabled>Archive</DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem tone="destructive" onSelect={onDelete}>
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function setup(ui = <Actions />) {
  const user = userEvent.setup({ delay: null });
  render(ui);
  return { user, trigger: screen.getByRole("button", { name: "Row actions" }) };
}

describe("DropdownMenu", () => {
  it("opens from a Button asChild trigger and exposes menu roles", async () => {
    const { user, trigger } = setup();
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    await user.click(trigger);
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(screen.getAllByRole("menuitem")).toHaveLength(4);
    expect(screen.getByRole("separator")).toBeInTheDocument();
    expect(screen.getByRole("group")).toBeInTheDocument();
  });

  it("runs onSelect and closes", async () => {
    const onEdit = vi.fn();
    const { user, trigger } = setup(<Actions onEdit={onEdit} />);
    await user.click(trigger);
    await user.click(screen.getByRole("menuitem", { name: /Edit/ }));
    expect(onEdit).toHaveBeenCalledOnce();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("does not select disabled items", async () => {
    const { user, trigger } = setup();
    await user.click(trigger);
    expect(screen.getByRole("menuitem", { name: "Archive" })).toHaveAttribute("aria-disabled", "true");
  });

  it("styles the destructive tone", async () => {
    const { user, trigger } = setup();
    await user.click(trigger);
    expect(screen.getByRole("menuitem", { name: "Delete" })).toHaveClass("text-destructive");
    expect(screen.getByRole("menuitem", { name: "Duplicate" })).not.toHaveClass("text-destructive");
  });

  it("opens with the keyboard, navigates and selects with Enter", async () => {
    const onEdit = vi.fn();
    const { user, trigger } = setup(<Actions onEdit={onEdit} />);
    trigger.focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: /Edit/ })).toHaveAttribute("data-highlighted");
    await user.keyboard("{Enter}");
    expect(onEdit).toHaveBeenCalled();
  });

  it("skips disabled items when arrowing", async () => {
    const { user, trigger } = setup();
    trigger.focus();
    await user.keyboard("{Enter}");
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Duplicate" })).toHaveAttribute("data-highlighted");
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Delete" })).toHaveAttribute("data-highlighted");
  });

  it("closes with Escape and returns focus to the trigger", async () => {
    const { user, trigger } = setup();
    await user.click(trigger);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("jumps to a matching item by typeahead", async () => {
    const { user, trigger } = setup();
    await user.click(trigger);
    await user.keyboard("del");
    expect(screen.getByRole("menuitem", { name: "Delete" })).toHaveAttribute("data-highlighted");
  });

  it("toggles checkbox items and keeps the menu open when prevented", async () => {
    const onCheckedChange = vi.fn();
    const user = userEvent.setup({ delay: null });
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>View</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuCheckboxItem checked onCheckedChange={onCheckedChange} onSelect={(e) => e.preventDefault()}>
            Show hidden
          </DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    await user.click(screen.getByRole("button", { name: "View" }));
    const item = screen.getByRole("menuitemcheckbox", { name: "Show hidden" });
    expect(item).toHaveAttribute("aria-checked", "true");
    await user.click(item);
    expect(onCheckedChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("selects a radio item", async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup({ delay: null });
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Sort</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuRadioGroup value="name" onValueChange={onValueChange}>
            <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="date">Date</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    await user.click(screen.getByRole("button", { name: "Sort" }));
    expect(screen.getByRole("menuitemradio", { name: "Name" })).toHaveAttribute("aria-checked", "true");
    await user.click(screen.getByRole("menuitemradio", { name: "Date" }));
    expect(onValueChange).toHaveBeenCalledWith("date");
  });

  it("opens a submenu with ArrowRight and closes it with ArrowLeft", async () => {
    const user = userEvent.setup({ delay: null });
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>Move to</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem>Inbox</DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    screen.getByRole("button", { name: "Open" }).focus();
    await user.keyboard("{Enter}{ArrowDown}{ArrowRight}");
    expect(screen.getByRole("menuitem", { name: "Inbox" })).toBeInTheDocument();
    await user.keyboard("{ArrowLeft}");
    expect(screen.queryByRole("menuitem", { name: "Inbox" })).not.toBeInTheDocument();
  });

  it("merges custom classes", async () => {
    const user = userEvent.setup({ delay: null });
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Open</DropdownMenuTrigger>
        <DropdownMenuContent className="custom">
          <DropdownMenuItem className="item-custom">One</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    );
    await user.click(screen.getByRole("button", { name: "Open" }));
    expect(screen.getByRole("menu")).toHaveClass("custom", "bg-popover");
    expect(screen.getByRole("menuitem")).toHaveClass("item-custom");
  });
});
