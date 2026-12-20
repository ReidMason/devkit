import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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
});

describe("DemoSite list page", () => {
  function renderList() {
    window.location.hash = "#/list";
    render(<DemoSite />);
    return userEvent.setup();
  }

  it("filters services by search", async () => {
    const user = renderList();
    expect(screen.getByText("billing")).toBeInTheDocument();
    await user.type(screen.getByRole("searchbox", { name: "Search services" }), "bill");
    expect(screen.getByText("billing")).toBeInTheDocument();
    expect(screen.queryByText("notifier")).not.toBeInTheDocument();
  });

  it("shows an empty state when nothing matches", async () => {
    const user = renderList();
    await user.type(screen.getByRole("searchbox", { name: "Search services" }), "zzz");
    expect(screen.getByText("No services match")).toBeInTheDocument();
  });

  it("selects all services in bulk", async () => {
    const user = renderList();
    await user.click(screen.getByRole("checkbox", { name: "Select billing" }));
    expect(screen.getByText(/1 selected/)).toBeInTheDocument();
    await user.click(screen.getByRole("checkbox", { name: /select all/i }));
    expect(screen.getByText(/4 selected/)).toBeInTheDocument();
  });

  it("opens a detail sheet for a service", async () => {
    const user = renderList();
    await user.click(screen.getByRole("button", { name: "View billing" }));
    expect(await screen.findByRole("dialog", { name: "billing" })).toBeInTheDocument();
  });

  it("confirms restarting the selected services", async () => {
    const user = renderList();
    await user.click(screen.getByRole("checkbox", { name: "Select billing" }));
    await user.click(screen.getByRole("button", { name: "Restart selected" }));
    expect(await screen.findByRole("dialog", { name: "Restart selected services?" })).toBeInTheDocument();
  });
});
