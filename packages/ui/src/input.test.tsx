import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Field } from "./field";
import { Input } from "./input";
import { Textarea } from "./textarea";

describe("Input", () => {
  it("types into an uncontrolled input", async () => {
    const user = userEvent.setup({ delay: null });
    render(<Input aria-label="Name" defaultValue="Ada" />);
    const input = screen.getByRole("textbox", { name: "Name" });
    await user.type(input, " L");
    expect(input).toHaveValue("Ada L");
  });

  it("follows a controlled parent", async () => {
    const user = userEvent.setup({ delay: null });
    function Parent() {
      const [v, setV] = useState("");
      return <Input aria-label="Name" value={v} onChange={(e) => setV(e.target.value.toUpperCase())} />;
    }
    render(<Parent />);
    await user.type(screen.getByRole("textbox"), "ab");
    expect(screen.getByRole("textbox")).toHaveValue("AB");
  });

  it("marks invalid through aria-invalid, bare and adorned", () => {
    render(
      <>
        <Input aria-label="A" invalid />
        <Input aria-label="B" invalid trailing="%" />
        <Input aria-label="C" />
      </>,
    );
    expect(screen.getByLabelText("A")).toBeInvalid();
    expect(screen.getByLabelText("B")).toBeInvalid();
    expect(screen.getByLabelText("C")).toBeValid();
  });

  it("renders leading and trailing adornments", () => {
    render(<Input aria-label="Opacity" leading={<span>icon</span>} trailing="%" />);
    expect(screen.getByText("icon")).toBeInTheDocument();
    expect(screen.getByText("%")).toBeInTheDocument();
  });

  it("does not accept typing when disabled or readOnly", async () => {
    const user = userEvent.setup({ delay: null });
    render(
      <>
        <Input aria-label="D" disabled />
        <Input aria-label="R" readOnly defaultValue="fixed" />
      </>,
    );
    await user.type(screen.getByLabelText("D"), "x");
    await user.type(screen.getByLabelText("R"), "x");
    expect(screen.getByLabelText("D")).toHaveValue("");
    expect(screen.getByLabelText("R")).toHaveValue("fixed");
  });

  it("submits with a native form", async () => {
    const user = userEvent.setup({ delay: null });
    const onSubmit = vi.fn((e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      return Object.fromEntries(new FormData(e.currentTarget));
    });
    render(
      <form onSubmit={onSubmit}>
        <Input aria-label="Name" name="name" trailing="x" />
        <Textarea aria-label="Bio" name="bio" />
        <button>go</button>
      </form>,
    );
    await user.type(screen.getByLabelText("Name"), "Ada");
    await user.type(screen.getByLabelText("Bio"), "hi");
    await user.click(screen.getByText("go"));
    expect(onSubmit.mock.results[0]?.value).toEqual({ name: "Ada", bio: "hi" });
  });

  it("forwards ref and className", () => {
    const ref = { current: null as HTMLInputElement | null };
    render(<Input aria-label="A" ref={ref} className="custom" />);
    expect(ref.current).toBe(screen.getByLabelText("A"));
    expect(ref.current).toHaveClass("custom");
  });
});

describe("Textarea", () => {
  it("grows with its content when autoGrow", async () => {
    const user = userEvent.setup({ delay: null });
    render(<Textarea aria-label="Notes" autoGrow />);
    const el = screen.getByLabelText("Notes");
    Object.defineProperty(el, "scrollHeight", { configurable: true, value: 123 });
    await user.type(el, "a");
    expect(el.style.height).toBe("123px");
  });

  it("does not set a height when autoGrow is off", async () => {
    const user = userEvent.setup({ delay: null });
    render(<Textarea aria-label="Notes" />);
    await user.type(screen.getByLabelText("Notes"), "a");
    expect(screen.getByLabelText("Notes").style.height).toBe("");
  });
});

describe("Field", () => {
  it("wires label, hint and required to the control", async () => {
    const user = userEvent.setup({ delay: null });
    render(
      <Field label="Email" hint="We never share it" required>
        <Input type="email" />
      </Field>,
    );
    const input = screen.getByLabelText(/Email/);
    expect(input).toBeRequired();
    expect(input).toHaveAccessibleDescription("We never share it");
    await user.click(screen.getByText("Email"));
    expect(input).toHaveFocus();
  });

  it("marks the control invalid and describes it with the error", () => {
    render(
      <Field label="Port" hint="1 to 65535" error="Must be a number">
        <Input />
      </Field>,
    );
    const input = screen.getByLabelText("Port");
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription("1 to 65535 Must be a number");
  });

  it("works with Textarea and adorned inputs, and merges aria-describedby", () => {
    render(
      <>
        <Field label="Bio" error="Too long">
          <Textarea />
        </Field>
        <Field label="Opacity" hint="percent">
          <Input trailing="%" aria-describedby="extra" />
        </Field>
        <p id="extra">extra</p>
      </>,
    );
    expect(screen.getByLabelText("Bio")).toBeInvalid();
    expect(screen.getByLabelText("Opacity")).toHaveAccessibleDescription("extra percent");
  });

  it("disables the control", () => {
    render(
      <Field label="Name" disabled>
        <Input />
      </Field>,
    );
    expect(screen.getByLabelText("Name")).toBeDisabled();
  });
});
