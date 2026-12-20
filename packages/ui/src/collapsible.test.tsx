import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Collapsible, CollapsibleContent, CollapsibleTrigger, type CollapsibleProps } from "./collapsible";

function Example(props: CollapsibleProps) {
  return (
    <Collapsible {...props}>
      <CollapsibleTrigger summary="4 hidden">Advanced options</CollapsibleTrigger>
      <CollapsibleContent>Retry limit</CollapsibleContent>
    </Collapsible>
  );
}

const trigger = () => screen.getByRole("button", { name: /Advanced options/ });

describe("Collapsible", () => {
  it("is closed by default and toggles on click", async () => {
    const user = userEvent.setup({ delay: null });
    render(<Example />);
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Retry limit")).not.toBeInTheDocument();
    await user.click(trigger());
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("region", { name: /Advanced options/ })).toHaveTextContent("Retry limit");
    await user.click(trigger());
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
  });

  it("is not wrapped in a heading", () => {
    render(<Example />);
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });

  it("starts open with defaultOpen and toggles with the keyboard", async () => {
    const user = userEvent.setup({ delay: null });
    render(<Example defaultOpen />);
    expect(screen.getByText("Retry limit")).toBeInTheDocument();
    await user.tab();
    await user.keyboard("{Enter}");
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
  });

  it("works controlled and reports changes", async () => {
    const user = userEvent.setup({ delay: null });
    const onOpenChange = vi.fn();
    function Controlled() {
      const [open, setOpen] = useState(false);
      return <Example open={open} onOpenChange={(v) => { onOpenChange(v); setOpen(v); }} />;
    }
    render(<Controlled />);
    await user.click(trigger());
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
  });

  it("does not open when disabled", async () => {
    const user = userEvent.setup({ delay: null });
    render(<Example disabled />);
    expect(trigger()).toBeDisabled();
    await user.click(trigger());
    expect(screen.queryByText("Retry limit")).not.toBeInTheDocument();
  });

  it("renders a custom trigger with asChild", async () => {
    const user = userEvent.setup({ delay: null });
    render(
      <Collapsible>
        <CollapsibleTrigger asChild>
          <button type="button">Show more</button>
        </CollapsibleTrigger>
        <CollapsibleContent>More</CollapsibleContent>
      </Collapsible>,
    );
    await user.click(screen.getByRole("button", { name: "Show more" }));
    expect(screen.getByText("More")).toBeInTheDocument();
  });
});
