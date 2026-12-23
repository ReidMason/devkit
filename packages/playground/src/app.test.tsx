import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { App } from "./app";

afterEach(() => {
  cleanup();
  window.location.hash = "";
});

const viewButton = (name: string) =>
  within(document.querySelector<HTMLElement>("nav[aria-label=View]")!).getByRole(
    "button",
    { name },
  );

describe("App view switch", () => {
  it("shows the component demos by default, and opens the demo site from them", async () => {
    render(<App />);
    expect(
      screen.getByRole("heading", { level: 1, name: "UI playground" }),
    ).toBeInTheDocument();
    expect(viewButton("Components")).toHaveAttribute("aria-pressed", "true");

    await userEvent.click(viewButton("Demo site"));
    expect(
      await screen.findByRole("navigation", { name: "Main" }),
    ).toBeInTheDocument();
    expect(viewButton("Demo site")).toHaveAttribute("aria-pressed", "true");
  });

  it("returns to the component demos from the demo site", async () => {
    window.location.hash = "#/states";
    render(<App />);
    await userEvent.click(viewButton("Components"));
    expect(
      await screen.findByRole("heading", { level: 1, name: "UI playground" }),
    ).toBeInTheDocument();
    expect(viewButton("Components")).toHaveAttribute("aria-pressed", "true");
  });

  it("opens the demo site directly from a route hash", () => {
    window.location.hash = "#/settings";
    render(<App />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Settings" }),
    ).toBeInTheDocument();
  });
});
