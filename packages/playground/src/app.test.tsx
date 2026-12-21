import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { App } from "./app";

afterEach(() => {
  cleanup();
  window.location.hash = "";
});

describe("App view switch", () => {
  it("shows the component demos by default", () => {
    render(<App />);
    expect(
      screen.getByRole("heading", { level: 1, name: "UI playground" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Components" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("switches between the components and the demo site", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Demo site" }));
    expect(
      await screen.findByRole("navigation", { name: "Main" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Demo site" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await user.click(screen.getByRole("button", { name: "Components" }));
    expect(
      await screen.findByRole("heading", { level: 1, name: "UI playground" }),
    ).toBeInTheDocument();
  });

  it("opens the demo site directly from a route hash", () => {
    window.location.hash = "#/settings";
    render(<App />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Settings" }),
    ).toBeInTheDocument();
  });
});
