import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  type SelectTriggerProps,
} from "./select";

beforeAll(() => {
  Element.prototype.hasPointerCapture ??= () => false;
  Element.prototype.setPointerCapture ??= () => {};
  Element.prototype.releasePointerCapture ??= () => {};
  Element.prototype.scrollIntoView ??= () => {};
});

function Engines({
  trigger,
  ...root
}: { trigger?: Partial<SelectTriggerProps> } & React.ComponentProps<typeof Select>) {
  return (
    <Select {...root}>
      <SelectTrigger aria-label="Search engine" {...trigger}>
        <SelectValue placeholder="Pick an engine" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>General</SelectLabel>
          <SelectItem value="google">Google</SelectItem>
          <SelectItem value="duckduckgo">DuckDuckGo</SelectItem>
          <SelectItem value="bing" disabled>
            Bing
          </SelectItem>
        </SelectGroup>
        <SelectSeparator />
        <SelectGroup>
          <SelectLabel>Code</SelectLabel>
          <SelectItem value="github">GitHub</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

function setup(ui = <Engines />) {
  const user = userEvent.setup({ delay: null });
  render(ui);
  return { user, trigger: screen.getByRole("combobox", { name: "Search engine" }) };
}

describe("Select", () => {
  it("shows the placeholder until a value is chosen", () => {
    const { trigger } = setup();
    expect(trigger).toHaveTextContent("Pick an engine");
    expect(trigger).toHaveAttribute("data-placeholder");
  });

  it("opens on click and lists options, groups and separator", async () => {
    const { user, trigger } = setup();
    await user.click(trigger);
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    expect(screen.getAllByRole("option")).toHaveLength(4);
    expect(screen.getByRole("group", { name: "General" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Code" })).toBeInTheDocument();
  });

  it("selects an option, closes and reports the value", async () => {
    const onValueChange = vi.fn();
    const { user, trigger } = setup(<Engines onValueChange={onValueChange} />);
    await user.click(trigger);
    await user.click(screen.getByRole("option", { name: "DuckDuckGo" }));
    expect(onValueChange).toHaveBeenCalledWith("duckduckgo");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(trigger).toHaveTextContent("DuckDuckGo");
  });

  it("marks the selected option as checked", async () => {
    const { user, trigger } = setup(<Engines defaultValue="github" />);
    await user.click(trigger);
    expect(screen.getByRole("option", { name: "GitHub" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("option", { name: "Google" })).toHaveAttribute("aria-selected", "false");
  });

  it("does not select disabled options", async () => {
    const onValueChange = vi.fn();
    const { user, trigger } = setup(<Engines onValueChange={onValueChange} />);
    await user.click(trigger);
    const bing = screen.getByRole("option", { name: "Bing" });
    expect(bing).toHaveAttribute("aria-disabled", "true");
    await user.click(bing);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("opens with the keyboard, navigates and selects with Enter", async () => {
    const { user, trigger } = setup();
    trigger.focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    await user.keyboard("{ArrowDown}{Enter}");
    expect(trigger).not.toHaveTextContent("Pick an engine");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("closes with Escape and keeps focus on the trigger", async () => {
    const { user, trigger } = setup();
    await user.click(trigger);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("jumps to a matching option by typeahead", async () => {
    const { user, trigger } = setup();
    await user.click(trigger);
    await user.keyboard("git");
    expect(screen.getByRole("option", { name: "GitHub" })).toHaveAttribute("data-highlighted");
  });

  it("follows a controlled parent", async () => {
    function Parent() {
      const [value, setValue] = useState("google");
      return <Engines value={value} onValueChange={setValue} />;
    }
    const { user, trigger } = setup(<Parent />);
    expect(trigger).toHaveTextContent("Google");
    await user.click(trigger);
    await user.click(screen.getByRole("option", { name: "GitHub" }));
    expect(trigger).toHaveTextContent("GitHub");
  });

  it("does not open when disabled", async () => {
    const { user, trigger } = setup(<Engines disabled />);
    expect(trigger).toBeDisabled();
    await user.click(trigger);
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("submits the value under its name in a native form", async () => {
    const user = userEvent.setup({ delay: null });
    render(
      <form aria-label="form">
        <Engines name="engine" defaultValue="google" />
      </form>,
    );
    const data = () => new FormData(screen.getByRole("form") as HTMLFormElement).get("engine");
    expect(data()).toBe("google");
    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByRole("option", { name: "GitHub" }));
    expect(data()).toBe("github");
  });

  it("exposes the invalid state and merges custom classes", () => {
    const { trigger } = setup(<Engines trigger={{ "aria-invalid": true, className: "custom" }} />);
    expect(trigger).toHaveAttribute("aria-invalid", "true");
    expect(trigger).toHaveClass("custom", "aria-invalid:border-destructive");
  });

  it.each([
    ["sm", "h-8"],
    ["md", "h-10"],
    ["lg", "h-12"],
  ] as const)("sizes the trigger %s", (size, cls) => {
    const { trigger } = setup(<Engines trigger={{ size }} />);
    expect(trigger).toHaveClass(cls);
  });
});
