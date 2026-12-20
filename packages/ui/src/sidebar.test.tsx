import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NavItem, Sidebar, SidebarBrand, SidebarFooter, SidebarNav } from "./index";

function RouterLink({ to, children, ...props }: { to: string; children?: React.ReactNode } & React.ComponentProps<"a">) {
  return (
    <a href={to} data-router="true" {...props}>
      {children}
    </a>
  );
}

describe("NavItem", () => {
  it("renders as a router link via asChild and marks the active item", () => {
    render(
      <NavItem asChild active>
        <RouterLink to="/servers">Servers</RouterLink>
      </NavItem>,
    );
    const link = screen.getByRole("link", { name: "Servers" });
    expect(link).toHaveAttribute("data-router", "true");
    expect(link).toHaveAttribute("href", "/servers");
    expect(link).toHaveAttribute("aria-current", "page");
  });

  it("omits aria-current when inactive", () => {
    render(<NavItem href="/a">A</NavItem>);
    expect(screen.getByRole("link", { name: "A" })).not.toHaveAttribute("aria-current");
  });

  it("is reachable by keyboard with the shared focus ring", async () => {
    render(<NavItem href="/a">A</NavItem>);
    await userEvent.tab();
    const link = screen.getByRole("link", { name: "A" });
    expect(link).toHaveFocus();
    expect(link.className).toContain("focus-visible:ring-2");
  });
});

describe("Sidebar", () => {
  function renderShell() {
    return render(
      <Sidebar data-testid="shell">
        <SidebarBrand>Plex Ani Sync</SidebarBrand>
        <SidebarNav aria-label="Main">
          <NavItem href="/servers" active>
            Servers
          </NavItem>
          <NavItem href="/settings">Settings</NavItem>
        </SidebarNav>
        <SidebarFooter>
          <button type="button">Sign out</button>
        </SidebarFooter>
      </Sidebar>,
    );
  }

  it("renders brand, a labelled nav landmark and footer", () => {
    renderShell();
    expect(screen.getByText("Plex Ani Sync")).toBeInTheDocument();
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(within(nav).getAllByRole("link").map((l) => l.textContent)).toEqual(["Servers", "Settings"]);
    expect(screen.getByRole("button", { name: "Sign out" })).toBeInTheDocument();
  });

  it("tabs through nav items then footer in order", async () => {
    renderShell();
    await userEvent.tab();
    expect(screen.getByRole("link", { name: "Servers" })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole("link", { name: "Settings" })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Sign out" })).toHaveFocus();
  });

  it("stacks as a top bar by default and a column from md", () => {
    renderShell();
    const shell = screen.getByTestId("shell");
    expect(shell).toHaveClass("flex-row", "md:flex-col");
  });

  it("merges className and forwards ref", () => {
    const ref = { current: null as HTMLElement | null };
    render(<Sidebar ref={ref} className="extra" data-testid="s" />);
    expect(screen.getByTestId("s")).toHaveClass("extra");
    expect(ref.current).toBeInstanceOf(HTMLElement);
  });
});
