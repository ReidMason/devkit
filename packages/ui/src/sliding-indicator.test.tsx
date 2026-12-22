import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { NavItem, SidebarNav } from "./sidebar";
import { SegmentedControl } from "./segmented-control";
import { Tabs, TabsList, TabsTrigger } from "./tabs";

const consumers = [
  {
    name: "SidebarNav",
    ui: (
      <SidebarNav>
        <NavItem href="#a">Overview</NavItem>
        <NavItem href="#b" active>Settings</NavItem>
      </SidebarNav>
    ),
    root: () => screen.getByRole("navigation"),
    indicator: (root: HTMLElement) => root.querySelector<HTMLElement>('[data-slot="sidebar-indicator"]')!,
  },
  {
    name: "SegmentedControl",
    ui: (
      <SegmentedControl
        aria-label="View"
        defaultValue="b"
        options={[{ value: "a", label: "A" }, { value: "b", label: "B" }]}
      />
    ),
    root: () => screen.getByRole("radiogroup"),
    indicator: (root: HTMLElement) => root.querySelector<HTMLElement>(":scope > span[aria-hidden]")!,
  },
  {
    name: "Tabs",
    ui: (
      <Tabs defaultValue="b">
        <TabsList aria-label="Sections">
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b">B</TabsTrigger>
        </TabsList>
      </Tabs>
    ),
    root: () => screen.getByRole("tablist"),
    indicator: (root: HTMLElement) => root.querySelector<HTMLElement>(":scope > span[aria-hidden]")!,
  },
];

describe.each(consumers)("$name sliding indicator", ({ ui, root, indicator }) => {
  it("only enables its transition after the first measurement has painted", async () => {
    render(ui);
    const list = root();
    expect(list).not.toHaveAttribute("data-ready");
    await vi.waitFor(() => expect(list).toHaveAttribute("data-ready"));
    expect(indicator(list).className).toMatch(/in-data-\[ready\]:motion-safe:transition-\[/);
    expect(indicator(list).className).not.toMatch(/(^|\s)motion-safe:transition-\[/);
  });
});
