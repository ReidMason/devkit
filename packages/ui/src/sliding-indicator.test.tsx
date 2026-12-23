import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { NavItem, SidebarNav } from "./sidebar";
import { SegmentedControl } from "./segmented-control";
import { Tabs, TabsList, TabsTrigger } from "./tabs";
import { applyStyles } from "./test-styles";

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
  },
];

describe.each(consumers)("$name sliding indicator", ({ ui, root }) => {
  beforeEach(() => vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] }));
  afterEach(() => vi.useRealTimers());

  it("only enables its transition after the first measurement has painted", () => {
    render(ui);
    const list = root();
    expect(list).not.toHaveAttribute("data-ready");
    vi.advanceTimersByTime(16);
    expect(list).not.toHaveAttribute("data-ready");
    vi.advanceTimersByTime(16);
    expect(list).toHaveAttribute("data-ready");
  });
});

describe("sliding indicator without ResizeObserver", () => {
  beforeEach(() => {
    vi.stubGlobal("ResizeObserver", undefined);
    vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (this: HTMLElement) {
      return this.getAttribute("aria-checked") === "true" ? (this.textContent === "Y" ? 200 : 50) : 0;
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("still moves the indicator when the active item changes", async () => {
    render(
      <SegmentedControl aria-label="mode" defaultValue="x" options={[
        { value: "x", label: "X" },
        { value: "y", label: "Y" },
      ]} />,
    );
    const group = screen.getByRole("radiogroup");
    expect(group.style.getPropertyValue("--indicator-x")).toBe("50px");
    await userEvent.click(screen.getByRole("radio", { name: "Y" }));
    await vi.waitFor(() => expect(group.style.getPropertyValue("--indicator-x")).toBe("200px"));
  });
});

describe("with nothing selected", () => {
  const nav = (active: boolean) => (
    <SidebarNav>
      <NavItem href="#a" active={active}>Overview</NavItem>
    </SidebarNav>
  );
  const opacity = () =>
    getComputedStyle(screen.getByRole("navigation").querySelector("[data-slot=sliding-indicator]")!).opacity;

  it("hides the selection, and shows it again with the next choice", async () => {
    const { rerender } = render(nav(false));
    await applyStyles();
    expect(opacity()).toBe("0");
    rerender(nav(true));
    await vi.waitFor(() => expect(opacity()).toBe("1"));
    rerender(nav(false));
    await vi.waitFor(() => expect(opacity()).toBe("0"));
  });
});
