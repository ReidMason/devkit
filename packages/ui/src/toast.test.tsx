import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Toaster, toast } from "./toast";
import { toastStore } from "./toast-store";

const toastOf = (text: string) => screen.getByText(text).closest("li")!;
const announcer = (live: "polite" | "assertive") =>
  screen.getAllByRole("status").find((node) => node.getAttribute("aria-live") === live);

beforeEach(() => {
  act(() => toastStore.reset());
});

afterEach(() => {
  vi.useRealTimers();
});

describe("Toaster", () => {
  it("renders a labelled notifications region", () => {
    render(<Toaster />);
    expect(screen.getByRole("region", { name: /Notifications/ })).toBeInTheDocument();
  });

  it("shows a toast fired imperatively with title and description", () => {
    render(<Toaster />);
    act(() => void toast.success("Saved", { description: "Settings updated" }));
    expect(toastOf("Saved")).toHaveTextContent("SavedSettings updated");
  });

  it("shows a plain toast without an icon", () => {
    render(<Toaster />);
    act(() => void toast("Copied"));
    expect(toastOf("Copied").querySelectorAll("svg")).toHaveLength(1);
  });

  it.each([
    ["error", "assertive"],
    ["warning", "assertive"],
    ["success", "polite"],
    ["info", "polite"],
  ] as const)("announces %s toasts with aria-live %s", async (variant, live) => {
    render(<Toaster />);
    act(() => void toast[variant]("Heads up"));
    await waitFor(() => expect(announcer(live)).toHaveTextContent("Heads up"));
    expect(toastOf("Heads up").querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("stacks several toasts", () => {
    render(<Toaster />);
    act(() => {
      toast.info("One");
      toast.info("Two");
    });
    expect(screen.getByText("One")).toBeInTheDocument();
    expect(screen.getByText("Two")).toBeInTheDocument();
  });

  it("caps visible toasts at the limit, keeping the newest", () => {
    render(<Toaster limit={2} />);
    act(() => {
      toast.info("One");
      toast.info("Two");
      toast.info("Three");
    });
    expect(screen.queryByText("One")).not.toBeInTheDocument();
    expect(screen.getByText("Two")).toBeInTheDocument();
    expect(screen.getByText("Three")).toBeInTheDocument();
  });

  it("dismisses with the close button, which is keyboard operable", async () => {
    const user = userEvent.setup({ delay: null });
    render(<Toaster />);
    act(() => void toast.info("Hello"));
    await user.tab();
    await user.tab();
    expect(screen.getByRole("button", { name: "Dismiss notification" })).toHaveFocus();
    await user.keyboard("{Enter}");
    await waitFor(() => expect(screen.queryByText("Hello")).not.toBeInTheDocument());
  });

  it("runs the action and closes the toast", async () => {
    const user = userEvent.setup({ delay: null });
    const onClick = vi.fn();
    render(<Toaster />);
    act(() => void toast.success("Deleted", { action: { label: "Undo", onClick } }));
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(onClick).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByText("Deleted")).not.toBeInTheDocument());
  });

  it("dismisses by id and dismisses all", async () => {
    render(<Toaster />);
    let first = "";
    act(() => {
      first = toast.info("First");
      toast.info("Second");
    });
    act(() => toast.dismiss(first));
    await waitFor(() => expect(screen.queryByText("First")).not.toBeInTheDocument());
    expect(screen.getByText("Second")).toBeInTheDocument();
    act(() => toast.dismiss());
    await waitFor(() => expect(screen.queryByText("Second")).not.toBeInTheDocument());
  });

  it("auto dismisses after the duration", async () => {
    vi.useFakeTimers();
    render(<Toaster duration={1000} />);
    act(() => void toast.info("Brief"));
    expect(screen.getByText("Brief")).toBeInTheDocument();
    await act(() => vi.advanceTimersByTimeAsync(1500));
    expect(screen.queryByText("Brief")).not.toBeInTheDocument();
  });

  it("lets a toast override the default duration", async () => {
    vi.useFakeTimers();
    render(<Toaster duration={1000} />);
    act(() => void toast.info("Lingering", { duration: 5000 }));
    await act(() => vi.advanceTimersByTimeAsync(2000));
    expect(screen.getByText("Lingering")).toBeInTheDocument();
  });

  it("pauses the countdown while hovered", async () => {
    const user = userEvent.setup({ delay: null });
    render(<Toaster />);
    act(() => void toast.info("Hold on"));
    const bar = screen.getByTestId("toast-countdown");
    expect(bar).not.toHaveAttribute("data-paused");
    await user.hover(toastOf("Hold on"));
    expect(bar).toHaveAttribute("data-paused", "true");
    await user.unhover(toastOf("Hold on"));
    expect(bar).not.toHaveAttribute("data-paused");
  });

  it("pauses the countdown while focus is inside the toast", async () => {
    const user = userEvent.setup({ delay: null });
    render(<Toaster />);
    act(() => void toast.info("Focus me"));
    await user.tab();
    await user.tab();
    expect(screen.getByTestId("toast-countdown")).toHaveAttribute("data-paused", "true");
  });

  it("shows no countdown for sticky toasts", () => {
    render(<Toaster />);
    act(() => void toast.info("Sticky", { duration: Infinity }));
    expect(screen.queryByTestId("toast-countdown")).not.toBeInTheDocument();
  });

  it("forwards props to the viewport and merges className", () => {
    render(<Toaster label="Alerts" className="custom" data-testid="viewport" />);
    expect(screen.getByRole("region", { name: /Alerts/ })).toBeInTheDocument();
    expect(screen.getByTestId("viewport")).toHaveClass("custom");
  });
});

describe("toast.promise", () => {
  it("shows loading, then success from the resolved value", async () => {
    let resolve!: (value: number) => void;
    const promise = new Promise<number>((r) => (resolve = r));
    render(<Toaster />);
    act(() => void toast.promise(promise, { loading: "Syncing", success: (n) => `Synced ${n}`, error: "Failed" }));
    expect(toastOf("Syncing")).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByTestId("toast-countdown")).not.toBeInTheDocument();
    await act(async () => resolve(3));
    expect(toastOf("Synced 3")).not.toHaveAttribute("aria-busy");
    expect(screen.queryByText("Syncing")).not.toBeInTheDocument();
  });

  it("shows the droplet spinner while loading, without a second announcement", async () => {
    let resolve!: () => void;
    const promise = new Promise<void>((r) => (resolve = r));
    render(<Toaster />);
    act(() => void toast.promise(promise, { loading: "Syncing", success: "Synced", error: "Failed" }));
    const spinner = toastOf("Syncing").querySelector("[data-spinner]");
    expect(spinner).toHaveAttribute("aria-hidden", "true");
    await act(async () => resolve());
    expect(toastOf("Synced").querySelector("[data-spinner]")).toBeNull();
  });

  it("turns into an error toast on rejection", async () => {
    let reject!: (reason: Error) => void;
    const promise = new Promise<number>((_, r) => (reject = r));
    render(<Toaster />);
    act(() => void toast.promise(promise, { loading: "Syncing", success: "Done", error: "Could not sync" }).catch(() => {}));
    await act(async () => reject(new Error("offline")));
    expect(toastOf("Could not sync")).toHaveAttribute("data-variant", "error");
  });

  it("returns the original promise", async () => {
    const promise = Promise.resolve(1);
    expect(toast.promise(promise, { loading: "x", success: "y", error: "z" })).toBe(promise);
  });
});
