import { act, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import {
  ConfirmDialog,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "./index";
import { applyStyles, outline, shadows } from "./test-styles";

const overlays: [string, string, ReactNode][] = [
  [
    "Dialog",
    "dialog",
    <Dialog defaultOpen>
      <DialogContent>
        <DialogTitle>Rename</DialogTitle>
        <DialogDescription>Pick a name.</DialogDescription>
      </DialogContent>
    </Dialog>,
  ],
  ["ConfirmDialog", "dialog", <ConfirmDialog defaultOpen title="Restart?" description="It takes a minute." onConfirm={() => {}} />],
  [
    "Sheet",
    "dialog",
    <Sheet defaultOpen>
      <SheetContent>
        <SheetTitle>Settings</SheetTitle>
        <SheetDescription>Tune.</SheetDescription>
      </SheetContent>
    </Sheet>,
  ],
  [
    "Popover",
    "dialog",
    <Popover defaultOpen>
      <PopoverTrigger>Schedule</PopoverTrigger>
      <PopoverContent aria-label="Schedule">Every day</PopoverContent>
    </Popover>,
  ],
  [
    "DropdownMenu",
    "menu",
    <DropdownMenu defaultOpen>
      <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>Edit</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>,
  ],
  [
    "Select",
    "listbox",
    <Select defaultOpen defaultValue="a">
      <SelectTrigger aria-label="Engine">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="a">A</SelectItem>
      </SelectContent>
    </Select>,
  ],
];

beforeAll(() => {
  Element.prototype.scrollIntoView = () => {};
});

afterEach(() => document.documentElement.classList.remove("dark"));

describe.each(["light", "dark"] as const)("overlays in %s mode", (mode) => {
  it.each(overlays)("%s is a solid shape with no outline and one black shadow", async (_name, role, ui) => {
    document.documentElement.classList.toggle("dark", mode === "dark");
    await act(async () => {
      render(
        <>
          {ui}
          <span data-testid="popover" className="bg-popover" />
        </>,
      );
    });
    await applyStyles();
    const overlay = screen.getByRole(role);

    expect(getComputedStyle(overlay).backgroundColor).toBe(getComputedStyle(screen.getByTestId("popover")).backgroundColor);
    expect(outline(overlay)).toEqual([]);
    expect(shadows(overlay)).toHaveLength(1);
    expect(shadows(overlay)[0]).toMatch(/10px 30px -8px/);
    expect(shadows(overlay)[0]).toMatch(/^oklab\(0 none none \/ 0\.35\)/);
  });
});

it("dims the page behind a dialog with black in dark mode", async () => {
  document.documentElement.classList.add("dark");
  render(overlays[0]![2]);
  await applyStyles();
  const scrim = document.querySelector("[data-slot=dialog-overlay]")!;
  expect(getComputedStyle(scrim).backgroundColor).toBe("oklab(0 none none / 0.55)");
});
