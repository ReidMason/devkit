import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Toggle } from "./toggle";

function setup(ui = <Toggle aria-label="Notifications" />) {
  const user = userEvent.setup({ delay: null });
  render(ui);
  return { user, toggle: screen.getByRole("switch", { name: "Notifications" }) };
}

describe("Toggle", () => {
  it("starts off and flips on click when uncontrolled", async () => {
    const { user, toggle } = setup();
    expect(toggle).toHaveAttribute("aria-checked", "false");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "true");
    expect(toggle).toHaveAttribute("data-state", "checked");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("data-state", "unchecked");
  });

  it("honours defaultChecked", () => {
    const { toggle } = setup(<Toggle aria-label="Notifications" defaultChecked />);
    expect(toggle).toHaveAttribute("aria-checked", "true");
  });

  it("reports the next value through onCheckedChange", async () => {
    const onCheckedChange = vi.fn();
    const { user, toggle } = setup(<Toggle aria-label="Notifications" onCheckedChange={onCheckedChange} />);
    await user.click(toggle);
    await user.click(toggle);
    expect(onCheckedChange.mock.calls).toEqual([[true], [false]]);
  });

  it("stays put when controlled until the parent updates", async () => {
    const onCheckedChange = vi.fn();
    const { user, toggle } = setup(
      <Toggle aria-label="Notifications" checked={false} onCheckedChange={onCheckedChange} />,
    );
    await user.click(toggle);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(toggle).toHaveAttribute("aria-checked", "false");
  });

  it("follows a controlled parent", async () => {
    function Parent() {
      const [on, setOn] = useState(false);
      return <Toggle aria-label="Notifications" checked={on} onCheckedChange={setOn} />;
    }
    const { user, toggle } = setup(<Parent />);
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "true");
  });

  it("toggles with Space and Enter", async () => {
    const { user, toggle } = setup();
    toggle.focus();
    await user.keyboard(" ");
    expect(toggle).toHaveAttribute("aria-checked", "true");
    await user.keyboard("{Enter}");
    expect(toggle).toHaveAttribute("aria-checked", "false");
  });

  it("does nothing when disabled", async () => {
    const onCheckedChange = vi.fn();
    const { user, toggle } = setup(<Toggle aria-label="Notifications" disabled onCheckedChange={onCheckedChange} />);
    await user.click(toggle);
    expect(onCheckedChange).not.toHaveBeenCalled();
    expect(toggle).toHaveAttribute("aria-checked", "false");
  });

  it("still calls a consumer onClick", async () => {
    const onClick = vi.fn();
    const { user, toggle } = setup(<Toggle aria-label="Notifications" onClick={onClick} />);
    await user.click(toggle);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("uses the chosen Theme token for the on track", () => {
    const { toggle } = setup(<Toggle aria-label="Notifications" color="destructive" />);
    expect(toggle.className).toContain("data-[state=checked]:bg-destructive");
  });

  it("keeps the secondary on track distinct from the page background", () => {
    const { toggle } = setup(<Toggle aria-label="Notifications" color="secondary" defaultChecked />);
    expect(toggle.className).toContain("data-[state=checked]:bg-secondary-foreground");
  });

  it("draws the thumb with the thumb token so it stays light in dark mode", () => {
    const { toggle } = setup();
    const thumb = toggle.querySelector("span")!;
    expect(thumb.className).toContain("bg-thumb");
    expect(thumb.className).not.toContain("bg-background");
  });
});
