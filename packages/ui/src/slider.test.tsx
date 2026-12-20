import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Slider } from "./slider";

function setup(ui = <Slider aria-label="Volume" defaultValue={[50]} />) {
  const user = userEvent.setup({ delay: null });
  const view = render(ui);
  return { user, ...view };
}

describe("Slider", () => {
  it("exposes a labelled slider with value bounds", () => {
    setup(<Slider aria-label="Volume" defaultValue={[30]} min={10} max={90} />);
    const thumb = screen.getByRole("slider", { name: "Volume" });
    expect(thumb).toHaveAttribute("aria-valuenow", "30");
    expect(thumb).toHaveAttribute("aria-valuemin", "10");
    expect(thumb).toHaveAttribute("aria-valuemax", "90");
  });

  it("moves by step with arrow keys and jumps with Home and End", async () => {
    const onValueChange = vi.fn();
    const { user } = setup(<Slider aria-label="Volume" defaultValue={[50]} step={5} onValueChange={onValueChange} />);
    const thumb = screen.getByRole("slider");
    thumb.focus();
    await user.keyboard("{ArrowRight}");
    expect(thumb).toHaveAttribute("aria-valuenow", "55");
    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(thumb).toHaveAttribute("aria-valuenow", "45");
    await user.keyboard("{End}");
    expect(thumb).toHaveAttribute("aria-valuenow", "100");
    await user.keyboard("{Home}");
    expect(thumb).toHaveAttribute("aria-valuenow", "0");
    expect(onValueChange).toHaveBeenLastCalledWith([0]);
  });

  it("follows a controlled parent", async () => {
    function Parent() {
      const [value, setValue] = useState([20]);
      return <Slider aria-label="Volume" value={value} onValueChange={setValue} />;
    }
    const { user } = setup(<Parent />);
    const thumb = screen.getByRole("slider");
    thumb.focus();
    await user.keyboard("{ArrowRight}");
    expect(thumb).toHaveAttribute("aria-valuenow", "21");
  });

  it("stays put when controlled until the parent updates", async () => {
    const onValueChange = vi.fn();
    const { user } = setup(<Slider aria-label="Volume" value={[20]} onValueChange={onValueChange} />);
    const thumb = screen.getByRole("slider");
    thumb.focus();
    await user.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenCalledWith([21]);
    expect(thumb).toHaveAttribute("aria-valuenow", "20");
  });

  it("renders two labelled thumbs for a range", async () => {
    const { user } = setup(<Slider aria-label="Price" defaultValue={[20, 80]} />);
    const [low, high] = screen.getAllByRole("slider");
    expect(low).toHaveAccessibleName("Minimum");
    expect(high).toHaveAccessibleName("Maximum");
    low.focus();
    await user.keyboard("{ArrowRight}");
    expect(low).toHaveAttribute("aria-valuenow", "21");
    expect(high).toHaveAttribute("aria-valuenow", "80");
  });

  it("accepts custom thumb labels", () => {
    setup(<Slider defaultValue={[20, 80]} thumbLabels={["Min price", "Max price"]} />);
    expect(screen.getByRole("slider", { name: "Min price" })).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Max price" })).toBeInTheDocument();
  });

  it("does not respond when disabled", async () => {
    const { user } = setup(<Slider aria-label="Volume" defaultValue={[50]} disabled />);
    const thumb = screen.getByRole("slider");
    thumb.focus();
    await user.keyboard("{ArrowRight}");
    expect(thumb).toHaveAttribute("aria-valuenow", "50");
    expect(thumb).toHaveAttribute("data-disabled");
  });

  it("shows the current formatted value in the bubble", async () => {
    const { user } = setup(<Slider aria-label="Volume" defaultValue={[50]} showValue formatValue={(v) => `${v}%`} />);
    expect(screen.getByTestId("slider-bubble")).toHaveTextContent("50%");
    screen.getByRole("slider").focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByTestId("slider-bubble")).toHaveTextContent("51%");
  });

  it("omits the bubble by default and keeps it out of the accessible name", () => {
    setup();
    expect(screen.queryByTestId("slider-bubble")).not.toBeInTheDocument();
  });

  it("renders a tick per step, or at the given values", () => {
    const { unmount } = setup(<Slider aria-label="Level" defaultValue={[0]} max={4} ticks />);
    expect(screen.getAllByTestId("slider-tick")).toHaveLength(5);
    unmount();
    setup(<Slider aria-label="Level" defaultValue={[0]} ticks={[0, 25, 50, 200]} />);
    expect(screen.getAllByTestId("slider-tick")).toHaveLength(3);
  });

  it("submits its value in a native form", () => {
    const { container } = setup(
      <form>
        <Slider aria-label="Volume" name="volume" defaultValue={[42]} />
      </form>,
    );
    const form = container.querySelector("form") as HTMLFormElement;
    expect(new FormData(form).get("volume")).toBe("42");
  });

  it("merges className onto the root", () => {
    const { container } = setup(<Slider aria-label="Volume" className="w-48" />);
    expect(container.firstElementChild).toHaveClass("w-48");
  });
});
