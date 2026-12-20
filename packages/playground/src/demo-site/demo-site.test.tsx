import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import * as ui from "@reidmason/ui";
import { deploys, services } from "./data";
import { DemoSite } from "./demo-site";

const routes = ["dashboard", "settings", "list", "states"];

afterEach(() => {
  cleanup();
  document.documentElement.removeAttribute("style");
  document.documentElement.classList.remove("dark");
  window.location.hash = "";
});

describe("DemoSite", () => {
  it.each(routes)("renders the %s route with shared navigation", (route) => {
    window.location.hash = `#/${route}`;
    render(<DemoSite />);
    expect(
      screen.getByRole("navigation", { name: "Main" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("navigation", { name: "Breadcrumb" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
  });

  it("falls back to the dashboard for an unknown hash", () => {
    window.location.hash = "#/nope";
    render(<DemoSite />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Dashboard" }),
    ).toBeInTheDocument();
  });

  it("follows hash changes", async () => {
    window.location.hash = "#/dashboard";
    render(<DemoSite />);
    window.location.hash = "#/settings";
    expect(
      await screen.findByRole("heading", { level: 1, name: "Settings" }),
    ).toBeInTheDocument();
  });

  it("shows deploys, service health and an incident banner on the dashboard", () => {
    window.location.hash = "#/dashboard";
    render(<DemoSite />);
    const table = screen.getByRole("table", { name: "Recent deploys" });
    expect(within(table).getAllByRole("row")).toHaveLength(deploys.length + 1);
    expect(
      screen.getByRole("heading", { level: 3, name: "Service health" }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole("img", { name: /^(healthy|degraded|down)$/ }),
    ).toHaveLength(services.length);
    expect(screen.getByText("failed")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent(/notifier/);
  });

  it("shows the settings form controls and a danger card with hold to delete", () => {
    window.location.hash = "#/settings";
    render(<DemoSite />);
    expect(screen.getByLabelText(/Workspace name/)).toBeInTheDocument();
    expect(screen.getByLabelText("Description")).toBeInTheDocument();
    expect(
      screen.getByRole("switch", { name: "Deploy notifications" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("combobox", { name: "Region" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("slider", { name: "Concurrent deploys" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("radiogroup", { name: "Deploy strategy" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("checkbox", { name: "Require approval for production" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /hold to delete/i }),
    ).toBeInTheDocument();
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
    await user.type(
      screen.getByRole("searchbox", { name: "Search services" }),
      "bill",
    );
    expect(screen.getByText("billing")).toBeInTheDocument();
    expect(screen.queryByText("notifier")).not.toBeInTheDocument();
  });

  it("shows an empty state when nothing matches", async () => {
    const user = renderList();
    await user.type(
      screen.getByRole("searchbox", { name: "Search services" }),
      "zzz",
    );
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
    expect(
      await screen.findByRole("dialog", { name: "billing" }),
    ).toBeInTheDocument();
  });

  it("confirms restarting the selected services", async () => {
    const user = renderList();
    await user.click(screen.getByRole("checkbox", { name: "Select billing" }));
    await user.click(screen.getByRole("button", { name: "Restart selected" }));
    expect(
      await screen.findByRole("dialog", { name: "Restart selected services?" }),
    ).toBeInTheDocument();
  });
});

describe("DemoSite states page", () => {
  it("shows loading, empty and error states on the states route", () => {
    window.location.hash = "#/states";
    render(<DemoSite />);
    expect(
      screen.getByRole("status", { name: "Loading deploys" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "No deploys yet" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("alert")[0]).toHaveTextContent("Deploy failed");
    expect(
      screen.getByRole("button", { name: "Trigger toast" }),
    ).toBeInTheDocument();
  });
});

describe("DemoSite theme controls", () => {
  const root = document.documentElement;

  it.each(routes)("are available on the %s route", (route) => {
    window.location.hash = `#/${route}`;
    render(<DemoSite />);
    expect(
      screen.getByRole("switch", { name: "Dark mode" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Tweak theme" }),
    ).toBeInTheDocument();
  });

  it("toggles the dark class for the whole site", async () => {
    render(<DemoSite />);
    const toggle = screen.getByRole("switch", { name: "Dark mode" });
    await userEvent.click(toggle);
    expect(root).toHaveClass("dark");
    await userEvent.click(toggle);
    expect(root).not.toHaveClass("dark");
  });

  it("tweaks accent and radius as CSS variables and resets them", async () => {
    render(<DemoSite />);
    await userEvent.click(screen.getByRole("button", { name: "Tweak theme" }));

    await userEvent.click(
      await screen.findByRole("button", { name: "Accent Orange" }),
    );
    expect(root.style.getPropertyValue("--primary")).not.toBe("");
    expect(root.style.getPropertyValue("--ring")).toBe(
      root.style.getPropertyValue("--primary"),
    );

    fireEvent.keyDown(screen.getByRole("slider", { name: "Radius" }), {
      key: "End",
    });
    expect(root.style.getPropertyValue("--radius")).toBe("1rem");

    await userEvent.click(screen.getByRole("button", { name: "Reset tweaks" }));
    expect(root.style.getPropertyValue("--primary")).toBe("");
    expect(root.style.getPropertyValue("--ring")).toBe("");
    expect(root.style.getPropertyValue("--radius")).toBe("");
  });
});

const siteSources = import.meta.glob<string>(
  ["./*.tsx", "!./*.test.tsx"],
  { query: "?raw", import: "default", eager: true },
);

function importedFromUi(source: string) {
  const names = new Set<string>();
  for (const [, list] of source.matchAll(
    /import\s*\{([^}]*)\}\s*from\s*"@reidmason\/ui"/g,
  )) {
    for (const entry of list.split(",")) {
      const name = entry.trim().split(/\s+as\s+/)[0];
      if (name && !name.startsWith("type ")) names.add(name);
    }
  }
  return names;
}

describe("DemoSite component coverage", () => {
  it("uses every UI package component on at least one page", () => {
    const used = new Set(Object.values(siteSources).flatMap((s) => [...importedFromUi(s)]));
    const components = Object.keys(ui).filter((name) => /^[A-Z]/.test(name));
    expect(components.filter((name) => !used.has(name))).toEqual([]);
  });
});
