import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Tabs, TabsContent, TabsList, TabsTrigger, type TabsProps } from "./tabs";

function Example(props: Partial<TabsProps>) {
  return (
    <Tabs defaultValue="queue" {...props}>
      <TabsList aria-label="Sections">
        <TabsTrigger value="queue" count={12}>Queue</TabsTrigger>
        <TabsTrigger value="history">History</TabsTrigger>
        <TabsTrigger value="settings" disabled>Settings</TabsTrigger>
        <TabsTrigger value="logs">Logs</TabsTrigger>
      </TabsList>
      <TabsContent value="queue">Queue panel</TabsContent>
      <TabsContent value="history">History panel</TabsContent>
      <TabsContent value="logs">Logs panel</TabsContent>
    </Tabs>
  );
}

function setup(props: Partial<TabsProps> = {}) {
  const user = userEvent.setup({ delay: null });
  render(<Example {...props} />);
  return { user, tab: (name: string | RegExp) => screen.getByRole("tab", { name }) };
}

describe("Tabs", () => {
  it("exposes tablist, tab and tabpanel roles wired together", () => {
    const { tab } = setup();
    expect(screen.getByRole("tablist", { name: "Sections" })).toBeInTheDocument();
    expect(tab(/Queue/)).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Queue panel");
    expect(screen.getByRole("tabpanel")).toHaveAttribute("aria-labelledby", tab(/Queue/).id);
  });

  it("switches panels on click", async () => {
    const { user, tab } = setup();
    await user.click(tab("History"));
    expect(tab("History")).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("History panel");
  });

  it("renders the count badge inside the tab name", () => {
    const { tab } = setup();
    expect(tab(/^Queue\s*12$/)).toBeInTheDocument();
    expect(tab("History")).not.toHaveTextContent(/\d/);
  });

  it("moves with arrow keys, skips disabled tabs and wraps", async () => {
    const { user, tab } = setup();
    tab(/Queue/).focus();
    await user.keyboard("{ArrowRight}");
    expect(tab("History")).toHaveFocus();
    expect(tab("History")).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{ArrowRight}");
    expect(tab("Logs")).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(tab(/Queue/)).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(tab("Logs")).toHaveFocus();
  });

  it("jumps with Home and End", async () => {
    const { user, tab } = setup();
    tab(/Queue/).focus();
    await user.keyboard("{End}");
    expect(tab("Logs")).toHaveFocus();
    await user.keyboard("{Home}");
    expect(tab(/Queue/)).toHaveFocus();
  });

  it("only moves focus with manual activation until Enter or Space", async () => {
    const { user, tab } = setup({ activationMode: "manual" });
    tab(/Queue/).focus();
    await user.keyboard("{ArrowRight}");
    expect(tab("History")).toHaveFocus();
    expect(tab("History")).toHaveAttribute("aria-selected", "false");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Queue panel");
    await user.keyboard("{Enter}");
    expect(tab("History")).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{ArrowRight}");
    await user.keyboard(" ");
    expect(tab("Logs")).toHaveAttribute("aria-selected", "true");
  });

  it("does not select a disabled tab", async () => {
    const onValueChange = vi.fn();
    const { user, tab } = setup({ onValueChange });
    await user.click(tab("Settings"));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(tab("Settings")).toBeDisabled();
  });

  it("follows a controlled parent", async () => {
    function Parent() {
      const [value, setValue] = useState("queue");
      return <Example value={value} onValueChange={setValue} />;
    }
    const user = userEvent.setup({ delay: null });
    render(<Parent />);
    await user.click(screen.getByRole("tab", { name: "Logs" }));
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Logs panel");
  });

  it("forwards className and native props", () => {
    render(
      <Tabs defaultValue="a">
        <TabsList className="custom-list" data-testid="list">
          <TabsTrigger value="a" className="custom-trigger">A</TabsTrigger>
        </TabsList>
      </Tabs>,
    );
    expect(screen.getByTestId("list")).toHaveAttribute("role", "tablist");
    expect(screen.getByRole("tab")).toHaveClass("custom-trigger");
    expect(screen.getByRole("tablist").parentElement).toHaveClass("custom-list");
  });

  it("measures the active tab for the sliding indicator", async () => {
    const widths = new Map<string, number>([["Queue", 80], ["History", 100]]);
    const offsets = new Map<string, number>([["Queue", 0], ["History", 80]]);
    const text = (el: HTMLElement) => el.textContent?.replace(/\d+$/, "") ?? "";
    const w = vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (this: HTMLElement) {
      return widths.get(text(this)) ?? 0;
    });
    const l = vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (this: HTMLElement) {
      return offsets.get(text(this)) ?? 0;
    });
    const { user, tab } = setup();
    const list = screen.getByRole("tablist");
    expect(list.style.getPropertyValue("--indicator-w")).toBe("80px");
    await user.click(tab("History"));
    await vi.waitFor(() => expect(list.style.getPropertyValue("--indicator-x")).toBe("80px"));
    expect(list.style.getPropertyValue("--indicator-w")).toBe("100px");
    w.mockRestore();
    l.mockRestore();
  });
});
