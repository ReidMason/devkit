import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Chip, ChipGroup, type ChipGroupProps } from "./chip";

describe("Chip", () => {
  it("is an unpressed toggle button by default", () => {
    render(<Chip>New to list</Chip>);
    expect(screen.getByRole("button", { name: "New to list" })).toHaveAttribute("aria-pressed", "false");
  });

  it("toggles on click and reports the new state", async () => {
    const user = userEvent.setup({ delay: null });
    const onPressedChange = vi.fn();
    render(<Chip onPressedChange={onPressedChange}>New to list</Chip>);
    const chip = screen.getByRole("button");
    await user.click(chip);
    expect(chip).toHaveAttribute("aria-pressed", "true");
    expect(onPressedChange).toHaveBeenLastCalledWith(true);
    await user.click(chip);
    expect(chip).toHaveAttribute("aria-pressed", "false");
    expect(onPressedChange).toHaveBeenLastCalledWith(false);
  });

  it("starts pressed with defaultPressed", () => {
    render(<Chip defaultPressed>On</Chip>);
    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "true");
  });

  it("stays put when controlled until the parent updates", async () => {
    const user = userEvent.setup({ delay: null });
    const onPressedChange = vi.fn();
    render(<Chip pressed={false} onPressedChange={onPressedChange}>Off</Chip>);
    await user.click(screen.getByRole("button"));
    expect(onPressedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "false");
  });

  it("toggles from the keyboard", async () => {
    const user = userEvent.setup({ delay: null });
    render(<Chip>Key</Chip>);
    await user.tab();
    expect(screen.getByRole("button")).toHaveFocus();
    await user.keyboard(" ");
    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "true");
  });

  it("ignores clicks and focus when disabled", async () => {
    const user = userEvent.setup({ delay: null });
    const onPressedChange = vi.fn();
    render(<Chip disabled onPressedChange={onPressedChange}>Nope</Chip>);
    await user.click(screen.getByRole("button"));
    expect(onPressedChange).not.toHaveBeenCalled();
    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("uses the shared focus ring", () => {
    render(<Chip>Ring</Chip>);
    expect(screen.getByRole("button").className).toContain("focus-visible:ring-2");
  });
});

function setup(props: Partial<ChipGroupProps> = {}) {
  const user = userEvent.setup({ delay: null });
  render(
    <ChipGroup aria-label="Filters" {...({ type: "multiple", ...props } as ChipGroupProps)}>
      <Chip value="new">New to list</Chip>
      <Chip value="watching">Becomes watching</Chip>
      <Chip value="skipped" disabled>Skipped</Chip>
      <Chip value="done">Done</Chip>
    </ChipGroup>,
  );
  return { user, chip: (name: string) => screen.getByRole("button", { name }) };
}

describe("ChipGroup", () => {
  it("is a labelled group of chips", () => {
    setup();
    expect(screen.getByRole("group", { name: "Filters" })).toBeInTheDocument();
    expect(screen.getAllByRole("button")).toHaveLength(4);
  });

  it("multi-select presses any number of chips", async () => {
    const onValueChange = vi.fn();
    const { user, chip } = setup({ type: "multiple", onValueChange });
    await user.click(chip("New to list"));
    await user.click(chip("Done"));
    expect(chip("New to list")).toHaveAttribute("aria-pressed", "true");
    expect(chip("Done")).toHaveAttribute("aria-pressed", "true");
    expect(onValueChange).toHaveBeenLastCalledWith(["new", "done"]);
    await user.click(chip("New to list"));
    expect(onValueChange).toHaveBeenLastCalledWith(["done"]);
  });

  it("single-select keeps one chip pressed and can clear it", async () => {
    const onValueChange = vi.fn();
    const { user, chip } = setup({ type: "single", onValueChange });
    await user.click(chip("New to list"));
    await user.click(chip("Done"));
    expect(chip("New to list")).toHaveAttribute("aria-pressed", "false");
    expect(chip("Done")).toHaveAttribute("aria-pressed", "true");
    expect(onValueChange).toHaveBeenLastCalledWith("done");
    await user.click(chip("Done"));
    expect(chip("Done")).toHaveAttribute("aria-pressed", "false");
    expect(onValueChange).toHaveBeenLastCalledWith(undefined);
  });

  it("honours defaultValue", () => {
    const { chip } = setup({ type: "multiple", defaultValue: ["watching"] });
    expect(chip("Becomes watching")).toHaveAttribute("aria-pressed", "true");
  });

  it("follows a controlled value", async () => {
    const onValueChange = vi.fn();
    const { user, chip } = setup({ type: "single", value: "new", onValueChange });
    await user.click(chip("Done"));
    expect(onValueChange).toHaveBeenCalledWith("done");
    expect(chip("New to list")).toHaveAttribute("aria-pressed", "true");
  });

  it("stays cleared when a controlled single group is deselected to undefined", async () => {
    function Controlled() {
      const [value, setValue] = useState<string | undefined>();
      return (
        <ChipGroup type="single" aria-label="Filter" value={value} onValueChange={setValue}>
          <Chip value="a">A</Chip>
          <Chip value="b">B</Chip>
        </ChipGroup>
      );
    }
    const user = userEvent.setup();
    render(<Controlled />);
    const a = screen.getByRole("button", { name: "A" });
    await user.click(a);
    await user.click(a);
    expect(a).toHaveAttribute("aria-pressed", "false");
    await user.click(a);
    expect(a).toHaveAttribute("aria-pressed", "true");
  });

  it("moves focus with arrow keys, wrapping and skipping disabled chips", async () => {
    const { user, chip } = setup();
    await user.tab();
    expect(chip("New to list")).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(chip("Becomes watching")).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(chip("Done")).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(chip("New to list")).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(chip("Done")).toHaveFocus();
  });

  it("jumps to the ends with Home and End without changing selection", async () => {
    const { user, chip } = setup();
    await user.tab();
    await user.keyboard("{End}");
    expect(chip("Done")).toHaveFocus();
    await user.keyboard("{Home}");
    expect(chip("New to list")).toHaveFocus();
    expect(chip("Done")).toHaveAttribute("aria-pressed", "false");
  });

  it("disables every chip when the group is disabled", () => {
    setup({ disabled: true });
    for (const b of screen.getAllByRole("button")) expect(b).toBeDisabled();
  });
});
