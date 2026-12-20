import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button, Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardRow, CardTitle } from "./index";

describe("Card", () => {
  it("composes header, content and footer", () => {
    render(
      <Card data-testid="card">
        <CardHeader>
          <CardTitle>Plex server</CardTitle>
          <CardDescription>Syncs every hour</CardDescription>
          <CardAction>
            <Button size="sm">Edit</Button>
          </CardAction>
        </CardHeader>
        <CardContent>Body</CardContent>
        <CardFooter>Footer</CardFooter>
      </Card>,
    );
    expect(screen.getByRole("heading", { name: "Plex server" })).toBeInTheDocument();
    expect(screen.getByText("Syncs every hour")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Edit" })).toBeInTheDocument();
    expect(screen.getByText("Body")).toBeInTheDocument();
    expect(screen.getByText("Footer")).toBeInTheDocument();
  });

  it("defaults to a flat default md card", () => {
    render(<Card data-testid="card" />);
    const card = screen.getByTestId("card");
    expect(card).toHaveClass("border-border", "bg-background", "[--card-pad:1rem]");
    expect(card.className).not.toMatch(/shadow/);
    expect(card).toHaveAttribute("data-variant", "default");
  });

  it("uses tighter density at sm", () => {
    render(<Card size="sm" data-testid="card" />);
    expect(screen.getByTestId("card")).toHaveClass("[--card-pad:0.75rem]");
  });

  it("renders the muted variant", () => {
    render(<Card variant="muted" data-testid="card" />);
    expect(screen.getByTestId("card")).toHaveClass("bg-muted");
  });

  it("marks the selected variant with a primary border", () => {
    render(<Card variant="selected" data-testid="card" />);
    expect(screen.getByTestId("card")).toHaveClass("border-primary", "ring-primary");
  });

  it("passes native props and merges className", () => {
    render(<Card className="p-0" aria-label="Server" role="group" />);
    expect(screen.getByRole("group", { name: "Server" })).toHaveClass("p-0");
  });

  it("forwards ref as a plain prop", () => {
    const ref = { current: null as HTMLDivElement | null };
    render(<Card ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  describe("interactive", () => {
    it("renders a focusable link with hover, pressed and focus styles when asChild", async () => {
      render(
        <Card asChild variant="interactive">
          <a href="/servers/1">Open server</a>
        </Card>,
      );
      const link = screen.getByRole("link", { name: "Open server" });
      expect(link).toHaveClass("hover:bg-accent/60", "active:bg-accent", "focus-visible:ring-2", "motion-safe:transition-colors");
      await userEvent.tab();
      expect(link).toHaveFocus();
    });

    it("activates a button card from the keyboard", async () => {
      const onClick = vi.fn();
      render(
        <Card asChild variant="interactive">
          <button type="button" onClick={onClick}>Pick</button>
        </Card>,
      );
      await userEvent.tab();
      await userEvent.keyboard("{Enter}");
      await userEvent.keyboard(" ");
      expect(onClick).toHaveBeenCalledTimes(2);
    });

    it("exposes selection through the consumer's aria state", () => {
      render(
        <Card asChild variant="selected">
          <button type="button" aria-pressed="true">Pick</button>
        </Card>,
      );
      expect(screen.getByRole("button", { name: "Pick" })).toHaveAttribute("aria-pressed", "true");
    });
  });

  describe("danger", () => {
    it("tints the border and divides its rows in the destructive colour", () => {
      render(
        <Card variant="danger" data-testid="card">
          <CardRow>
            <CardTitle>Reset sync state</CardTitle>
            <Button size="sm" variant="destructive">Reset</Button>
          </CardRow>
          <CardRow>Purge cache</CardRow>
        </Card>,
      );
      const card = screen.getByTestId("card");
      expect(card).toHaveClass("border-destructive", "divide-y", "divide-destructive/40");
      expect(card).toHaveAttribute("data-variant", "danger");
      expect(screen.getByRole("heading", { name: "Reset sync state" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Reset" })).toBeInTheDocument();
      expect(screen.getByText("Purge cache")).toHaveAttribute("data-slot", "card-row");
    });
  });

  describe("dividers", () => {
    it("adds a hairline under the header and over the footer only when divided", () => {
      const { rerender } = render(
        <Card>
          <CardHeader data-testid="header">h</CardHeader>
          <CardFooter data-testid="footer">f</CardFooter>
        </Card>,
      );
      expect(screen.getByTestId("header")).not.toHaveClass("border-b");
      expect(screen.getByTestId("footer")).not.toHaveClass("border-t");
      rerender(
        <Card>
          <CardHeader divided data-testid="header">h</CardHeader>
          <CardFooter divided data-testid="footer">f</CardFooter>
        </Card>,
      );
      expect(screen.getByTestId("header")).toHaveClass("border-b", "border-border");
      expect(screen.getByTestId("footer")).toHaveClass("border-t", "border-border");
    });
  });

  it("renders the title as a custom element with asChild", () => {
    render(
      <CardTitle asChild>
        <h2>Settings</h2>
      </CardTitle>,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Settings" })).toHaveClass("font-semibold");
  });
});
