import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, type AccordionProps } from "./accordion";

function Example(props: AccordionProps) {
  return (
    <Accordion {...props}>
      <AccordionItem value="general">
        <AccordionTrigger summary="3 options">General</AccordionTrigger>
        <AccordionContent>General settings</AccordionContent>
      </AccordionItem>
      <AccordionItem value="library">
        <AccordionTrigger icon={<svg data-testid="lib-icon" />}>Library</AccordionTrigger>
        <AccordionContent>Library settings</AccordionContent>
      </AccordionItem>
      <AccordionItem value="advanced" disabled>
        <AccordionTrigger>Advanced</AccordionTrigger>
        <AccordionContent>Advanced settings</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

function setup(props: AccordionProps) {
  const user = userEvent.setup({ delay: null });
  render(<Example {...props} />);
  return { user, trigger: (name: string | RegExp) => screen.getByRole("button", { name }) };
}

describe("Accordion", () => {
  it("renders triggers as buttons inside headings, collapsed by default", () => {
    const { trigger } = setup({ type: "single" });
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(3);
    expect(trigger(/General/)).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("General settings")).not.toBeInTheDocument();
  });

  it("opens a panel labelled by its trigger", async () => {
    const { user, trigger } = setup({ type: "single" });
    await user.click(trigger(/General/));
    expect(trigger(/General/)).toHaveAttribute("aria-expanded", "true");
    const region = screen.getByRole("region", { name: /General/ });
    expect(region).toHaveTextContent("General settings");
    expect(trigger(/General/)).toHaveAttribute("aria-controls", region.id);
  });

  it("single mode closes the other item", async () => {
    const { user, trigger } = setup({ type: "single" });
    await user.click(trigger(/General/));
    await user.click(trigger("Library"));
    expect(trigger(/General/)).toHaveAttribute("aria-expanded", "false");
    expect(trigger("Library")).toHaveAttribute("aria-expanded", "true");
  });

  it("single mode cannot collapse the open item unless collapsible", async () => {
    const { user, trigger } = setup({ type: "single", defaultValue: "general" });
    await user.click(trigger(/General/));
    expect(trigger(/General/)).toHaveAttribute("aria-expanded", "true");
  });

  it("collapsible single mode toggles closed", async () => {
    const { user, trigger } = setup({ type: "single", collapsible: true, defaultValue: "general" });
    await user.click(trigger(/General/));
    expect(trigger(/General/)).toHaveAttribute("aria-expanded", "false");
  });

  it("multiple mode keeps several items open", async () => {
    const { user, trigger } = setup({ type: "multiple" });
    await user.click(trigger(/General/));
    await user.click(trigger("Library"));
    expect(trigger(/General/)).toHaveAttribute("aria-expanded", "true");
    expect(trigger("Library")).toHaveAttribute("aria-expanded", "true");
  });

  it("reports value changes", async () => {
    const onValueChange = vi.fn();
    const { user, trigger } = setup({ type: "multiple", onValueChange });
    await user.click(trigger("Library"));
    expect(onValueChange).toHaveBeenCalledWith(["library"]);
  });

  it("toggles with Enter and Space and moves focus with arrow keys, skipping disabled", async () => {
    const { user, trigger } = setup({ type: "single", collapsible: true });
    await user.tab();
    expect(trigger(/General/)).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(trigger(/General/)).toHaveAttribute("aria-expanded", "true");
    await user.keyboard(" ");
    expect(trigger(/General/)).toHaveAttribute("aria-expanded", "false");
    await user.keyboard("{ArrowDown}");
    expect(trigger("Library")).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(trigger(/General/)).toHaveFocus();
  });

  it("disabled items cannot be opened", async () => {
    const { user, trigger } = setup({ type: "single" });
    expect(trigger("Advanced")).toBeDisabled();
    await user.click(trigger("Advanced"));
    expect(screen.queryByText("Advanced settings")).not.toBeInTheDocument();
  });

  it("shows summary text and hides the icon from assistive tech", () => {
    const { trigger } = setup({ type: "single" });
    expect(trigger(/General/)).toHaveTextContent("3 options");
    expect(screen.getByTestId("lib-icon").closest("span")).toHaveAttribute("aria-hidden", "true");
  });

  it("merges className and passes native props", () => {
    render(
      <Accordion type="single" className="custom" data-testid="root">
        <AccordionItem value="a" className="item">
          <AccordionTrigger className="trig">A</AccordionTrigger>
          <AccordionContent>x</AccordionContent>
        </AccordionItem>
      </Accordion>,
    );
    expect(screen.getByTestId("root")).toHaveClass("custom", "border-y");
    expect(screen.getByRole("button")).toHaveClass("trig");
  });
});
