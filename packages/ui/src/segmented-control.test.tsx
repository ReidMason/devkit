import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { SegmentedControl, type SegmentedControlProps } from "./segmented-control";

const options = [
  { value: "list", label: "List" },
  { value: "grid", label: "Grid" },
  { value: "board", label: "Board", disabled: true },
  { value: "table", label: "Table" },
] as const;

function setup(props: Partial<SegmentedControlProps> = {}) {
  const user = userEvent.setup({ delay: null });
  render(<SegmentedControl aria-label="View" options={options} {...props} />);
  return { user, radio: (name: string) => screen.getByRole("radio", { name }) };
}

describe("SegmentedControl", () => {
  it("exposes a radiogroup of radios", () => {
    setup({ defaultValue: "list" });
    expect(screen.getByRole("radiogroup", { name: "View" })).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(4);
  });

  it("selects on click and reports the value", async () => {
    const onValueChange = vi.fn();
    const { user, radio } = setup({ defaultValue: "list", onValueChange });
    await user.click(radio("Grid"));
    expect(radio("Grid")).toHaveAttribute("aria-checked", "true");
    expect(radio("List")).toHaveAttribute("aria-checked", "false");
    expect(onValueChange).toHaveBeenCalledWith("grid");
  });

  it("stays put when controlled until the parent updates", async () => {
    const onValueChange = vi.fn();
    const { user, radio } = setup({ value: "list", onValueChange });
    await user.click(radio("Grid"));
    expect(onValueChange).toHaveBeenCalledWith("grid");
    expect(radio("List")).toHaveAttribute("aria-checked", "true");
  });

  it("follows a controlled parent", async () => {
    function Parent() {
      const [value, setValue] = useState("list");
      return <SegmentedControl aria-label="View" options={options} value={value} onValueChange={setValue} />;
    }
    const user = userEvent.setup({ delay: null });
    render(<Parent />);
    await user.click(screen.getByRole("radio", { name: "Table" }));
    expect(screen.getByRole("radio", { name: "Table" })).toHaveAttribute("aria-checked", "true");
  });

  async function arrow(user: ReturnType<typeof userEvent.setup>, key: string, next: HTMLElement) {
    await user.keyboard(`{${key}>}`);
    await waitFor(() => expect(next).toHaveFocus());
    await user.keyboard(`{/${key}}`);
  }

  it("moves with arrows, skips disabled options and wraps", async () => {
    const { user, radio } = setup({ defaultValue: "list" });
    radio("List").focus();
    await arrow(user, "ArrowRight", radio("Grid"));
    expect(radio("Grid")).toHaveAttribute("aria-checked", "true");
    await arrow(user, "ArrowRight", radio("Table"));
    expect(radio("Table")).toHaveAttribute("aria-checked", "true");
    await arrow(user, "ArrowRight", radio("List"));
    await arrow(user, "ArrowLeft", radio("Table"));
    expect(radio("Table")).toHaveAttribute("aria-checked", "true");
  });

  it("jumps with Home and End", async () => {
    const { user, radio } = setup({ defaultValue: "grid" });
    radio("Grid").focus();
    await user.keyboard("{End}");
    expect(radio("Table")).toHaveFocus();
    await user.keyboard("{Home}");
    expect(radio("List")).toHaveFocus();
  });

  it("ignores disabled options", async () => {
    const onValueChange = vi.fn();
    const { user, radio } = setup({ defaultValue: "list", onValueChange });
    await user.click(radio("Board"));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(radio("Board")).toBeDisabled();
  });

  it("disables the whole group", () => {
    setup({ defaultValue: "list", disabled: true });
    for (const r of screen.getAllByRole("radio")) expect(r).toBeDisabled();
  });

  it("submits the selection under its name", async () => {
    let submitted = "";
    const user = userEvent.setup({ delay: null });
    render(
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitted = String(new FormData(e.currentTarget).get("view"));
        }}
      >
        <SegmentedControl aria-label="View" name="view" options={options} defaultValue="list" />
        <button type="submit">Save</button>
      </form>,
    );
    await user.click(screen.getByRole("radio", { name: "Table" }));
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(submitted).toBe("table");
  });

  it("applies size and fullWidth", () => {
    setup({ size: "lg", fullWidth: true, className: "custom" });
    expect(screen.getByRole("radiogroup")).toHaveClass("flex", "w-full", "custom");
    expect(screen.getByRole("radio", { name: "List" })).toHaveClass("h-12", "flex-1");
  });
});
