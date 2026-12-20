import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { SearchInput } from "./search-input";

describe("SearchInput", () => {
  it("renders a searchbox with a leading icon", () => {
    const { container } = render(<SearchInput aria-label="Find" />);
    expect(screen.getByRole("searchbox", { name: "Find" })).toBeInTheDocument();
    expect(container.querySelector("svg")).toBeInTheDocument();
  });

  it("shows the clear button only when there is a value", async () => {
    const user = userEvent.setup({ delay: null });
    render(<SearchInput aria-label="Find" />);
    expect(screen.queryByRole("button", { name: "Clear search" })).not.toBeInTheDocument();
    await user.type(screen.getByRole("searchbox"), "a");
    expect(screen.getByRole("button", { name: "Clear search" })).toBeInTheDocument();
  });

  it("clears an uncontrolled value with the button and refocuses the input", async () => {
    const user = userEvent.setup({ delay: null });
    const onChange = vi.fn();
    render(<SearchInput aria-label="Find" defaultValue="abc" onChange={onChange} />);
    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(screen.getByRole("searchbox")).toHaveValue("");
    expect(screen.getByRole("searchbox")).toHaveFocus();
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: "Clear search" })).not.toBeInTheDocument();
  });

  it("clears the button via keyboard", async () => {
    const user = userEvent.setup({ delay: null });
    render(<SearchInput aria-label="Find" defaultValue="abc" />);
    await user.tab();
    await user.tab();
    expect(screen.getByRole("button", { name: "Clear search" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("searchbox")).toHaveValue("");
  });

  it("clears on Escape and updates a controlled parent", async () => {
    const user = userEvent.setup({ delay: null });
    function Parent() {
      const [v, setV] = useState("");
      return (
        <>
          <SearchInput aria-label="Find" value={v} onChange={(e) => setV(e.target.value)} />
          <output>{v}</output>
        </>
      );
    }
    render(<Parent />);
    await user.type(screen.getByRole("searchbox"), "xy");
    expect(screen.getByRole("status")).toHaveTextContent("xy");
    await user.keyboard("{Escape}");
    expect(screen.getByRole("searchbox")).toHaveValue("");
    expect(screen.getByRole("status")).toHaveTextContent("");
  });

  it("lets Escape propagate when already empty", async () => {
    const user = userEvent.setup({ delay: null });
    const onKeyDown = vi.fn();
    render(
      <div onKeyDown={onKeyDown}>
        <SearchInput aria-label="Find" />
      </div>,
    );
    await user.type(screen.getByRole("searchbox"), "{Escape}");
    expect(onKeyDown).toHaveBeenCalled();
  });

  it("hides the clear button when disabled or read only", () => {
    render(
      <>
        <SearchInput aria-label="A" disabled defaultValue="x" />
        <SearchInput aria-label="B" readOnly defaultValue="x" />
      </>,
    );
    expect(screen.queryByRole("button", { name: "Clear search" })).not.toBeInTheDocument();
  });

  it("hides the native search cancel button so only the custom clear shows", () => {
    const { container } = render(<SearchInput aria-label="Find" />);
    expect(container.firstElementChild?.className).toContain("[&_input::-webkit-search-cancel-button]:appearance-none");
  });
});
