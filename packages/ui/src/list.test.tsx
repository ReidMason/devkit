import { render, screen, within } from "@testing-library/react";
import { Checkbox, EmptyState, List, ListItem, ListItemBody, ListItemLeading, ListItemTrailing } from "./index";

describe("List", () => {
  it("renders semantic list markup", () => {
    render(
      <List aria-label="Changes">
        <ListItem>One</ListItem>
        <ListItem>Two</ListItem>
      </List>,
    );
    const list = screen.getByRole("list", { name: "Changes" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
  });

  it("composes leading, body and trailing slots in order", () => {
    render(
      <List>
        <ListItem>
          <ListItemLeading>
            <Checkbox aria-label="Select" />
          </ListItemLeading>
          <ListItemBody>
            <span>Title</span>
            <span>Detail line</span>
          </ListItemBody>
          <ListItemTrailing>
            <button type="button">Edit</button>
          </ListItemTrailing>
        </ListItem>
      </List>,
    );
    const item = screen.getByRole("listitem");
    expect(within(item).getByRole("checkbox", { name: "Select" })).toBeInTheDocument();
    expect(within(item).getByText("Detail line")).toBeInTheDocument();
    expect(within(item).getByRole("button", { name: "Edit" })).toBeInTheDocument();
    const slots = Array.from(item.children).map((c) => c.getAttribute("data-slot"));
    expect(slots).toEqual(["list-item-leading", "list-item-body", "list-item-trailing"]);
  });

  it("marks a selected item without changing list semantics", () => {
    render(
      <List>
        <ListItem selected>Picked</ListItem>
        <ListItem>Other</ListItem>
      </List>,
    );
    const [picked, other] = screen.getAllByRole("listitem");
    expect(picked).toHaveAttribute("data-selected", "true");
    expect(picked).toHaveClass("bg-primary/5");
    expect(other).not.toHaveAttribute("data-selected");
  });

  it("shows the empty state instead of an empty list", () => {
    render(<List empty={<EmptyState title="Nothing skipped" />} />);
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Nothing skipped" })).toBeInTheDocument();
  });

  it("ignores the empty state when there are items", () => {
    render(
      <List empty={<EmptyState title="Nothing skipped" />}>
        <ListItem>Row</ListItem>
      </List>,
    );
    expect(screen.getByRole("list")).toBeInTheDocument();
    expect(screen.queryByText("Nothing skipped")).not.toBeInTheDocument();
  });

  it("passes native props and merges className", () => {
    render(
      <List className="extra" data-testid="list">
        <ListItem className="row" data-testid="item" />
      </List>,
    );
    expect(screen.getByTestId("list")).toHaveClass("extra");
    expect(screen.getByTestId("item")).toHaveClass("row");
  });

  it("sits on the card surface with the card radius", () => {
    render(
      <List aria-label="Plain">
        <ListItem>One</ListItem>
      </List>,
    );
    expect(screen.getByRole("list", { name: "Plain" })).toHaveClass("bg-card", "rounded-xl");
  });

  it("frames a header and the list on the card surface with the card radius", () => {
    const { container } = render(
      <List header={<div>Head</div>}>
        <ListItem>One</ListItem>
      </List>,
    );
    expect(container.querySelector('[data-slot="list-frame"]')).toHaveClass("bg-card", "rounded-xl");
    expect(container.querySelector('[data-slot="list-header"]')).toHaveClass("rounded-t-xl");
    expect(screen.getByRole("list")).toHaveClass("bg-card", "rounded-b-xl");
  });
});
