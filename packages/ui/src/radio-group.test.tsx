import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { RadioGroup, RadioItem } from "./radio-group";

function Fixture(props: Partial<React.ComponentProps<typeof RadioGroup>> & { variant?: "card"; disabledValue?: string }) {
  const { variant, disabledValue, ...rest } = props;
  return (
    <RadioGroup aria-label="Theme" {...rest}>
      <RadioItem value="light" label="Light" description="Bright surfaces" variant={variant} />
      <RadioItem value="dark" label="Dark" variant={variant} disabled={disabledValue === "dark"} />
      <RadioItem value="system" label="System" variant={variant} />
    </RadioGroup>
  );
}

const setup = (ui: React.ReactElement) => {
  const user = userEvent.setup({ delay: null });
  render(ui);
  return user;
};

describe("RadioGroup", () => {
  it("exposes a radiogroup of named radios", () => {
    setup(<Fixture />);
    expect(screen.getByRole("radiogroup", { name: "Theme" })).toBeInTheDocument();
    expect(screen.getAllByRole("radio").map((r) => r.getAttribute("aria-label") ?? r.textContent)).toHaveLength(3);
    expect(screen.getByRole("radio", { name: "Light" })).toHaveAccessibleDescription("Bright surfaces");
  });

  it("selects one at a time on click, also via the label", async () => {
    const user = setup(<Fixture />);
    await user.click(screen.getByRole("radio", { name: "Light" }));
    await user.click(screen.getByText("Dark"));
    expect(screen.getByRole("radio", { name: "Dark" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Light" })).not.toBeChecked();
  });

  it("moves focus with arrow keys, wrapping, and selects with Space", async () => {
    const user = setup(<Fixture defaultValue="light" />);
    await user.tab();
    expect(screen.getByRole("radio", { name: "Light" })).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("radio", { name: "Dark" })).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(screen.getByRole("radio", { name: "Light" })).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(screen.getByRole("radio", { name: "System" })).toHaveFocus();
    await user.keyboard(" ");
    expect(screen.getByRole("radio", { name: "System" })).toBeChecked();
  });

  it("skips disabled items when navigating", async () => {
    const user = setup(<Fixture defaultValue="light" disabledValue="dark" />);
    await user.tab();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("radio", { name: "System" })).toHaveFocus();
  });

  it("reports changes and supports controlled use", async () => {
    const onValueChange = vi.fn();
    function Parent() {
      const [value, setValue] = useState("light");
      return <Fixture value={value} onValueChange={(v) => { onValueChange(v); setValue(v); }} />;
    }
    const user = setup(<Parent />);
    await user.click(screen.getByRole("radio", { name: "System" }));
    expect(onValueChange).toHaveBeenCalledWith("system");
    expect(screen.getByRole("radio", { name: "System" })).toBeChecked();
  });

  it("makes the whole card row clickable and marks selection", async () => {
    const user = setup(<Fixture variant="card" />);
    const row = screen.getByText("Bright surfaces").closest("label") as HTMLElement;
    await user.click(row);
    expect(screen.getByRole("radio", { name: "Light" })).toBeChecked();
  });

  it("marks selection on the whole card without a side stripe", () => {
    setup(<Fixture variant="card" />);
    const cls = (screen.getByText("Light").closest("label") as HTMLElement).className;
    expect(cls).not.toMatch(/inset_[\d.]+rem_0/);
    expect(cls).toContain("has-[[data-state=checked]]:ring-1");
    expect(cls).toContain("has-[[data-state=checked]]:ring-primary");
    expect(cls).toContain("has-[[aria-invalid=true]]:has-[[data-state=checked]]:ring-destructive");
    expect(cls).toContain("has-[:focus-visible]:ring-2");
  });

  it("ignores clicks on disabled items", async () => {
    const user = setup(<Fixture disabledValue="dark" />);
    await user.click(screen.getByText("Dark"));
    expect(screen.getByRole("radio", { name: "Dark" })).not.toBeChecked();
  });

  it("exposes invalid state", () => {
    setup(
      <RadioGroup aria-label="Plan">
        <RadioItem value="a" label="A" aria-invalid />
      </RadioGroup>,
    );
    expect(screen.getByRole("radio", { name: "A" })).toHaveAttribute("aria-invalid", "true");
  });

  it("submits the selected value in a native form", async () => {
    const user = userEvent.setup({ delay: null });
    let data = new FormData();
    render(
      <form onSubmit={(e) => { e.preventDefault(); data = new FormData(e.currentTarget); }}>
        <Fixture name="theme" />
        <button type="submit">Send</button>
      </form>,
    );
    await user.click(screen.getByRole("radio", { name: "Dark" }));
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(data.get("theme")).toBe("dark");
  });
});
