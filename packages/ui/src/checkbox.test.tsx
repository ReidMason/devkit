import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Checkbox } from "./checkbox";

function setup(ui = <Checkbox label="Remember me" />) {
  const user = userEvent.setup({ delay: null });
  render(ui);
  return { user, box: screen.getByRole("checkbox", { name: "Remember me" }) };
}

describe("Checkbox", () => {
  it("toggles on click and via its label when uncontrolled", async () => {
    const { user, box } = setup();
    expect(box).toHaveAttribute("aria-checked", "false");
    await user.click(box);
    expect(box).toHaveAttribute("aria-checked", "true");
    await user.click(screen.getByText("Remember me"));
    expect(box).toHaveAttribute("aria-checked", "false");
  });

  it("honours defaultChecked and reports changes", async () => {
    const onCheckedChange = vi.fn();
    const { user, box } = setup(<Checkbox label="Remember me" defaultChecked onCheckedChange={onCheckedChange} />);
    expect(box).toBeChecked();
    await user.click(box);
    expect(onCheckedChange).toHaveBeenCalledWith(false);
  });

  it("follows a controlled parent", async () => {
    function Parent() {
      const [on, setOn] = useState<boolean | "indeterminate">("indeterminate");
      return <Checkbox label="Remember me" checked={on} onCheckedChange={setOn} />;
    }
    const { user, box } = setup(<Parent />);
    expect(box).toHaveAttribute("aria-checked", "mixed");
    expect(box).toHaveAttribute("data-state", "indeterminate");
    await user.click(box);
    expect(box).toBeChecked();
  });

  it("toggles with Space", async () => {
    const { user, box } = setup();
    await user.tab();
    expect(box).toHaveFocus();
    await user.keyboard(" ");
    expect(box).toBeChecked();
  });

  it("links the description to the control", () => {
    const { box } = setup(<Checkbox label="Remember me" description="Stay signed in for 30 days" />);
    expect(box).toHaveAccessibleDescription("Stay signed in for 30 days");
  });

  it("works without a visible label", () => {
    render(<Checkbox aria-label="Select row" />);
    expect(screen.getByRole("checkbox", { name: "Select row" })).toBeInTheDocument();
  });

  it("ignores interaction when disabled", async () => {
    const { user, box } = setup(<Checkbox label="Remember me" disabled />);
    expect(box).toBeDisabled();
    await user.click(screen.getByText("Remember me"));
    expect(box).not.toBeChecked();
  });

  it("exposes invalid state", () => {
    const { box } = setup(<Checkbox label="Remember me" aria-invalid />);
    expect(box).toHaveAttribute("aria-invalid", "true");
  });

  it("submits with a native form only when checked", async () => {
    const user = userEvent.setup({ delay: null });
    let data = new FormData();
    render(
      <form onSubmit={(e) => { e.preventDefault(); data = new FormData(e.currentTarget); }}>
        <Checkbox label="Remember me" name="remember" value="yes" />
        <button type="submit">Send</button>
      </form>,
    );
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(data.get("remember")).toBeNull();
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(data.get("remember")).toBe("yes");
  });

  it("merges className onto the root", () => {
    render(<Checkbox label="Remember me" className="custom" />);
    expect(document.querySelector(".custom")).not.toBeNull();
  });
});
