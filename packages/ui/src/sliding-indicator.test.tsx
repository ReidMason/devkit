import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SegmentedControl } from "./segmented-control";
import { NavItem, Sidebar, SidebarNav } from "./sidebar";
import { Tabs, TabsList, TabsTrigger } from "./tabs";

describe("sliding indicator without ResizeObserver", () => {
  beforeEach(() => vi.stubGlobal("ResizeObserver", undefined));
  afterEach(() => vi.unstubAllGlobals());

  it("renders Sidebar, Tabs and SegmentedControl and positions the indicator", () => {
    render(
      <>
        <Sidebar>
          <SidebarNav>
            <NavItem href="/a" active>
              A
            </NavItem>
          </SidebarNav>
        </Sidebar>
        <Tabs defaultValue="one">
          <TabsList>
            <TabsTrigger value="one">One</TabsTrigger>
          </TabsList>
        </Tabs>
        <SegmentedControl aria-label="mode" value="x" options={[
            { value: "x", label: "X" },
            { value: "y", label: "Y" },
          ]} />
      </>,
    );
    expect(screen.getByRole("radio", { name: "X" })).toBeChecked();
    expect(screen.getByRole("radiogroup")).toHaveStyle({ "--indicator-w": "0px" });
  });
});
