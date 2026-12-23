import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { deploys, recentChanges, services } from "./data";
import { DemoSite } from "./demo-site";

const { rendered, actual } = vi.hoisted(() => ({
  rendered: new Set<string>(),
  actual: {} as Record<string, unknown>,
}));

vi.mock("@reidmason/ui", async (importOriginal) => {
  const original = await importOriginal<Record<string, unknown>>();
  Object.assign(actual, original);
  const wrapped = Object.fromEntries(
    Object.entries(original).map(([name, value]) => {
      const renderable =
        typeof value === "function" ||
        (typeof value === "object" && value !== null && "$$typeof" in value);
      if (!/^[A-Z]/.test(name) || !renderable) return [name, value];
      const Wrapper = (props: object) => {
        rendered.add(name);
        return createElement(value as never, props);
      };
      return [name, Wrapper];
    }),
  );
  return wrapped;
});

import { routes as routeTable } from "./routes";

const routes = routeTable.map((route) => route.path);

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

  it.each([
    ["Restart", "checkbox", "Select all"],
    ["Cancel", "button", "Restart selected"],
  ])("moves focus on after %s to the %s that is still there", async (choice, role, name) => {
    const user = renderList();
    await user.click(screen.getByRole("checkbox", { name: "Select billing" }));
    await user.click(screen.getByRole("button", { name: "Restart selected" }));
    await user.click(screen.getByRole("button", { name: choice }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(screen.getByRole(role, { name })).toHaveFocus());
  });
});

describe("DemoSite overview page", () => {
  function renderOverview() {
    window.location.hash = "#/overview";
    render(<DemoSite />);
    return userEvent.setup();
  }

  it("marks Overview as the current nav item", () => {
    renderOverview();
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(within(nav).getByRole("link", { name: "Overview" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("shows connection status, the server url and sync activity", () => {
    renderOverview();
    expect(screen.getByText("Connected")).toBeInTheDocument();
    expect(screen.getByText("http://plex.internal:32400")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Sync activity" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sync now" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem").length).toBeGreaterThanOrEqual(
      recentChanges.length,
    );
  });

  it("filters recent changes by kind", async () => {
    const user = renderOverview();
    const list = () => screen.getByRole("list", { name: "Recent changes" });
    expect(within(list()).getAllByRole("listitem")).toHaveLength(
      recentChanges.length,
    );
    await user.click(screen.getByRole("radio", { name: "New" }));
    expect(within(list()).getAllByRole("listitem")).toHaveLength(
      recentChanges.filter((c) => c.kind === "new").length,
    );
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

  it("shows a spinner and skeleton placeholders while deploys load", () => {
    window.location.hash = "#/states";
    render(<DemoSite />);
    const loading = screen.getByRole("status", { name: "Loading deploys" });
    expect(loading).toBeInTheDocument();
    expect(loading.closest("[aria-busy]")).not.toBeNull();
    expect(
      document.querySelectorAll("[data-skeleton]").length,
    ).toBeGreaterThanOrEqual(deploys.length);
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

  it("changes the theme hue and radius as CSS variables and resets them", async () => {
    render(<DemoSite />);
    await userEvent.click(screen.getByRole("button", { name: "Tweak theme" }));

    const plum = await screen.findByRole("button", { name: "Hue Plum" });
    const orange = screen.getByRole("button", { name: "Hue Orange" });
    expect(plum).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(orange);
    expect(orange).toHaveAttribute("aria-pressed", "true");
    expect(Number(root.style.getPropertyValue("--theme-hue")) % 360).toBe(40);
    expect(root.style.getPropertyValue("--primary")).toBe("");

    const radius = screen.getByRole("slider", { name: "Radius" });
    fireEvent.keyDown(radius, { key: "End" });
    expect(root.style.getPropertyValue("--radius")).toBe("1.5rem");

    await userEvent.click(screen.getByRole("button", { name: "Reset tweaks" }));
    expect(plum).toHaveAttribute("aria-pressed", "true");
    expect(root.style.getPropertyValue("--theme-hue")).toBe("");
    expect(root.style.getPropertyValue("--radius")).toBe("");
    expect(radius).toHaveAttribute("aria-valuenow", "1");
  });

  it("starts the radius control at the theme's value", async () => {
    const theme = document.createElement("style");
    theme.textContent = ":root { --radius: 0.75rem; }";
    document.head.append(theme);
    try {
      render(<DemoSite />);
      await userEvent.click(screen.getByRole("button", { name: "Tweak theme" }));
      expect(await screen.findByRole("slider", { name: "Radius" })).toHaveAttribute("aria-valuenow", "0.75");
    } finally {
      theme.remove();
    }
  });
});

type User = ReturnType<typeof userEvent.setup>;

async function openAndDismiss(
  user: User,
  trigger: string,
  expected: { role: string; name: string },
) {
  await user.click(screen.getByRole("button", { name: trigger }));
  await screen.findByRole(expected.role, { name: expected.name });
  await user.keyboard("{Escape}");
}

const revealHiddenContent: Record<string, (user: User) => Promise<void>> = {
  dashboard: async (user) => {
    await user.click(screen.getByRole("tab", { name: /Failed/ }));
  },
  settings: async (user) => {
    await user.click(screen.getByRole("button", { name: "Advanced" }));
    await user.click(
      screen.getByRole("button", { name: "Keyboard shortcuts" }),
    );
  },
  overview: async () => {},
  states: async (user) => {
    await user.click(screen.getByRole("button", { name: "Trigger toast" }));
  },
  list: async (user) => {
    await openAndDismiss(user, "New service", {
      role: "dialog",
      name: "New service",
    });
    await openAndDismiss(user, "Activity", {
      role: "dialog",
      name: "Recent activity",
    });
    await openAndDismiss(user, "About search", {
      role: "dialog",
      name: "About search",
    });
    await user.click(screen.getByRole("button", { name: "View billing" }));
    await screen.findByRole("dialog", { name: "billing" });
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("checkbox", { name: "Select billing" }));
    await openAndDismiss(user, "Restart selected", {
      role: "dialog",
      name: "Restart selected services?",
    });
    await user.click(screen.getByRole("button", { name: "View" }));
    await user.click(await screen.findByRole("menuitem", { name: "Export" }));
    await screen.findByRole("menuitem", { name: /CSV/ });
    await user.keyboard("{Escape}{Escape}");
  },
};

describe("DemoSite component coverage", () => {
  it("renders every UI package component across the pages", async () => {
    const user = userEvent.setup();
    for (const route of routes) {
      window.location.hash = `#/${route}`;
      const { unmount } = render(<DemoSite />);
      await revealHiddenContent[route](user);
      unmount();
      cleanup();
    }
    const components = Object.keys(actual).filter((name) =>
      /^[A-Z]/.test(name),
    );
    expect(components.filter((name) => !rendered.has(name))).toEqual([]);
  });
});
