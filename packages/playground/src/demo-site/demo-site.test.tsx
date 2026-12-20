import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DemoSite } from "./demo-site";

const routes = ["dashboard", "settings", "list", "states"];

afterEach(() => {
  cleanup();
  window.location.hash = "";
});

describe("DemoSite", () => {
  it.each(routes)("renders the %s route with shared navigation", (route) => {
    window.location.hash = `#/${route}`;
    render(<DemoSite />);
    expect(screen.getByRole("navigation", { name: "Main" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
  });

  it("falls back to the dashboard for an unknown hash", () => {
    window.location.hash = "#/nope";
    render(<DemoSite />);
    expect(screen.getByRole("heading", { level: 1, name: "Dashboard" })).toBeInTheDocument();
  });

  it("follows hash changes", async () => {
    window.location.hash = "#/dashboard";
    render(<DemoSite />);
    window.location.hash = "#/settings";
    expect(await screen.findByRole("heading", { level: 1, name: "Settings" })).toBeInTheDocument();
  });

  it("shows the settings form controls and a danger card with hold to delete", () => {
    window.location.hash = "#/settings";
    render(<DemoSite />);
    expect(screen.getByLabelText(/Workspace name/)).toBeInTheDocument();
    expect(screen.getByLabelText("Description")).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: "Deploy notifications" })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Region" })).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Concurrent deploys" })).toBeInTheDocument();
    expect(screen.getByRole("radiogroup", { name: "Deploy strategy" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Require approval for production" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /hold to delete/i })).toBeInTheDocument();
  });
});
