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
    expect(toggle.className).toContain("data-[state=checked]:bg-muted-foreground");
  });

  it("draws the resting thumb with the thumb token so it stays light in dark mode", () => {
    const { toggle } = setup();
    const thumb = toggle.querySelector("span")!;
    expect(thumb.className).toContain("bg-thumb");
    expect(thumb.className).not.toMatch(/(?:^|\s)bg-background/);
  });

  it("submits its name and value in a native form only when on", async () => {
    const user = userEvent.setup({ delay: null });
    let data = new FormData();
    render(
      <form onSubmit={(e) => { e.preventDefault(); data = new FormData(e.currentTarget); }}>
        <Toggle aria-label="Notifications" name="notify" value="yes" />
        <button type="submit">Send</button>
      </form>,
    );
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(data.get("notify")).toBeNull();
    await user.click(screen.getByRole("switch", { name: "Notifications" }));
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(data.get("notify")).toBe("yes");
  });

  it("does not submit the surrounding form when toggled", async () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    const user = userEvent.setup({ delay: null });
    render(
      <form onSubmit={onSubmit}>
        <Toggle aria-label="Notifications" />
      </form>,
    );
    await user.click(screen.getByRole("switch"));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("keeps its fixed size when a consumer className tries to resize it", () => {
    const { toggle } = setup(<Toggle aria-label="Notifications" className="h-10 w-20" />);
    expect(toggle).toHaveClass("h-7", "w-12");
    expect(toggle).not.toHaveClass("h-10", "w-20");
  });

  it("positions the thumb from CSS variables rather than fixed offsets", () => {
    const { toggle } = setup();
    expect(toggle.className).toContain("[--toggle-inset:");
    expect(toggle.querySelector("span")!.className).not.toMatch(/left-\[1\.375rem\]|right-\[1\.375rem\]/);
  });

  it("flips via its label and links the description", async () => {
    const user = userEvent.setup({ delay: null });
    render(<Toggle label="Enable sync" description="Runs nightly" />);
    const toggle = screen.getByRole("switch", { name: "Enable sync" });
    expect(toggle).toHaveAccessibleDescription("Runs nightly");
    await user.click(screen.getByText("Enable sync"));
    expect(toggle).toBeChecked();
  });

  it("keeps a disabled labelled toggle inert", async () => {
    const user = userEvent.setup({ delay: null });
    render(<Toggle label="Enable sync" disabled />);
    await user.click(screen.getByText("Enable sync"));
    expect(screen.getByRole("switch", { name: "Enable sync" })).not.toBeChecked();
  });

  it("merges a consumer aria-describedby with the description id", () => {
    render(<><Toggle label="Enable sync" description="Runs nightly" aria-describedby="extra" /><p id="extra">Extra help</p></>);
    const toggle = screen.getByRole("switch", { name: "Enable sync" });
    expect(toggle).toHaveAccessibleDescription("Extra help Runs nightly");
  });

  it("keeps a consumer aria-describedby when there is no description", () => {
    render(
      <>
        <Toggle label="Enable sync" aria-describedby="extra" />
        <p id="extra">Extra help</p>
      </>,
    );
    expect(screen.getByRole("switch", { name: "Enable sync" })).toHaveAttribute("aria-describedby", "extra");
  });

  it("does not leave a dangling aria-describedby when a description has no label", () => {
    render(<Toggle aria-label="Notifications" description="Hidden" />);
    expect(screen.getByRole("switch", { name: "Notifications" })).not.toHaveAttribute("aria-describedby");
  });
});
