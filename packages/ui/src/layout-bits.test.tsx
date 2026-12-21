import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BreadcrumbLink, BreadcrumbPage, Breadcrumbs, Button, EmptyState, NavItem, PageHeader, SidebarNav } from "./index";

describe("EmptyState", () => {
  it("renders title, description and action", async () => {
    const onClick = vi.fn();
    render(
      <EmptyState
        title="No servers yet"
        description="Connect a Plex server to start syncing."
        action={<Button onClick={onClick}>Add server</Button>}
      />,
    );
    expect(screen.getByRole("heading", { level: 3, name: "No servers yet" })).toBeInTheDocument();
    expect(screen.getByText("Connect a Plex server to start syncing.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Add server" }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("hides the decorative icon from assistive tech and accepts a custom one", () => {
    render(<EmptyState title="Empty" icon={<svg data-testid="custom" />} />);
    expect(screen.getByTestId("custom").closest("[aria-hidden]")).toHaveAttribute("aria-hidden", "true");
  });

  it("supports heading level and compact size", () => {
    render(<EmptyState title="Nothing" size="compact" headingLevel={2} data-testid="e" />);
    expect(screen.getByRole("heading", { level: 2 })).toBeInTheDocument();
    expect(screen.getByTestId("e")).toHaveAttribute("data-size", "compact");
  });

  it("merges className and forwards ref", () => {
    const ref = { current: null as HTMLDivElement | null };
    render(<EmptyState ref={ref} title="x" className="mt-4" data-testid="e" />);
    expect(screen.getByTestId("e")).toHaveClass("mt-4");
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });
});

describe("PageHeader", () => {
  it("renders an h1 with description, actions and breadcrumbs above", () => {
    render(
      <PageHeader
        title="Libraries"
        description="Everything Plex knows about."
        actions={<Button>Sync all</Button>}
        breadcrumbs={
          <Breadcrumbs>
            <BreadcrumbLink href="/">Home</BreadcrumbLink>
            <BreadcrumbPage>Libraries</BreadcrumbPage>
          </Breadcrumbs>
        }
      />,
    );
    const header = screen.getByRole("banner");
    expect(within(header).getByRole("heading", { level: 1, name: "Libraries" })).toBeInTheDocument();
    expect(within(header).getByText("Everything Plex knows about.")).toBeInTheDocument();
    expect(within(header).getByRole("button", { name: "Sync all" })).toBeInTheDocument();
    const nav = within(header).getByRole("navigation", { name: "Breadcrumb" });
    expect(nav.compareDocumentPosition(screen.getByRole("heading", { level: 1 })) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("adds a divider only when asked", () => {
    const { rerender } = render(<PageHeader title="A" data-testid="h" />);
    expect(screen.getByTestId("h")).not.toHaveClass("border-b");
    rerender(<PageHeader title="A" divided data-testid="h" />);
    expect(screen.getByTestId("h")).toHaveClass("border-b", "border-border");
  });
});

describe("Breadcrumbs", () => {
  it("labels the nav and marks the current page", () => {
    render(
      <Breadcrumbs>
        <BreadcrumbLink href="/">Home</BreadcrumbLink>
        <BreadcrumbLink href="/libs">Libraries</BreadcrumbLink>
        <BreadcrumbPage>Anime</BreadcrumbPage>
      </Breadcrumbs>,
    );
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(nav).getAllByRole("listitem")).toHaveLength(3);
    expect(within(nav).getByText("Anime")).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
  });

  it("renders asChild links as the child element", () => {
    render(
      <Breadcrumbs>
        <BreadcrumbLink asChild>
          <a href="/router" data-testid="custom">Home</a>
        </BreadcrumbLink>
        <BreadcrumbPage>Here</BreadcrumbPage>
      </Breadcrumbs>,
    );
    expect(screen.getByTestId("custom")).toHaveAttribute("data-slot", "breadcrumb-link");
  });

  it("collapses middle items and expands them with the keyboard", async () => {
    const user = userEvent.setup();
    render(
      <Breadcrumbs maxItems={3}>
        <BreadcrumbLink href="/a">Home</BreadcrumbLink>
        <BreadcrumbLink href="/b">Libraries</BreadcrumbLink>
        <BreadcrumbLink href="/c">Anime</BreadcrumbLink>
        <BreadcrumbLink href="/d">Season 2</BreadcrumbLink>
        <BreadcrumbPage>Episode 4</BreadcrumbPage>
      </Breadcrumbs>,
    );
    expect(screen.queryByText("Libraries")).not.toBeInTheDocument();
    expect(screen.queryByText("Anime")).not.toBeInTheDocument();
    expect(screen.getByText("Home")).toBeInTheDocument();
    expect(screen.getByText("Season 2")).toBeInTheDocument();
    expect(screen.getByText("Episode 4")).toHaveAttribute("aria-current", "page");

    await user.tab();
    await user.tab();
    expect(screen.getByRole("button", { name: /show hidden breadcrumbs \(2\)/i })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.getByText("Libraries")).toBeInTheDocument();
    expect(screen.getByText("Anime")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    await vi.waitFor(() => expect(screen.getByRole("link", { name: "Libraries" })).toHaveFocus());
  });

  it("does not collapse when within maxItems", () => {
    render(
      <Breadcrumbs maxItems={4}>
        <BreadcrumbLink href="/">A</BreadcrumbLink>
        <BreadcrumbLink href="/b">B</BreadcrumbLink>
        <BreadcrumbPage>C</BreadcrumbPage>
      </Breadcrumbs>,
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("SidebarNav", () => {
  it("renders a decorative indicator behind the nav items", () => {
    const { container } = render(
      <SidebarNav>
        <NavItem href="#a" active>Overview</NavItem>
        <NavItem href="#b">Sync</NavItem>
      </SidebarNav>,
    );
    const indicator = container.querySelector('[data-slot="sidebar-indicator"]');
    expect(indicator).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("link", { name: "Overview" })).toHaveAttribute("aria-current", "page");
  });
});
