import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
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

  describe("theme controls", () => {
    const root = document.documentElement;

    it.each(routes)("are available on the %s route", (route) => {
      window.location.hash = `#/${route}`;
      render(<DemoSite />);
      expect(screen.getByRole("switch", { name: "Dark mode" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Tweak theme" })).toBeInTheDocument();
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

      await userEvent.click(await screen.findByRole("button", { name: "Accent Orange" }));
      expect(root.style.getPropertyValue("--primary")).not.toBe("");
      expect(root.style.getPropertyValue("--ring")).toBe(root.style.getPropertyValue("--primary"));

      fireEvent.keyDown(screen.getByRole("slider", { name: "Radius" }), { key: "End" });
      expect(root.style.getPropertyValue("--radius")).toBe("1rem");

      await userEvent.click(screen.getByRole("button", { name: "Reset tweaks" }));
      expect(root.style.getPropertyValue("--primary")).toBe("");
      expect(root.style.getPropertyValue("--ring")).toBe("");
      expect(root.style.getPropertyValue("--radius")).toBe("");
    });
  });
});
