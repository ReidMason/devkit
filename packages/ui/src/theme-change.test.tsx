import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRef, useState } from "react";
import { changeThemeFrom, Toggle } from ".";

function DarkMode() {
  const control = useRef<HTMLButtonElement>(null);
  const [dark, setDark] = useState(false);
  return (
    <Toggle
      ref={control}
      aria-label="Dark mode"
      checked={dark}
      onCheckedChange={() => changeThemeFrom(control.current, () => setDark((current) => !current))}
    />
  );
}

describe("changeThemeFrom without view transitions", () => {
  it("applies the change before it returns", () => {
    let mode = "light";
    changeThemeFrom(document.body, () => (mode = "dark"));
    expect(mode).toBe("dark");
  });

  it("still applies the change when the control is missing", () => {
    let mode = "light";
    changeThemeFrom(null, () => (mode = "dark"));
    expect(mode).toBe("dark");
  });

  it("follows every press of a control", async () => {
    render(<DarkMode />);
    const control = screen.getByRole("switch", { name: "Dark mode" });
    await userEvent.click(control);
    expect(control).toBeChecked();
    control.focus();
    await userEvent.keyboard(" ");
    expect(control).not.toBeChecked();
  });
});
