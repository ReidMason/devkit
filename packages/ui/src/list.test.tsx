import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState, type ReactNode } from "react";
import { Checkbox, EmptyState, List, ListItem, ListItemBody, ListItemLeading, ListItemTrailing } from "./index";
import { holdAnimations } from "./test-animations";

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

  const names = () => screen.getAllByRole("listitem").map((row) => row.textContent);

  function Named({ rows, empty }: { rows: string[]; empty?: string }) {
    return (
      <List empty={empty && <EmptyState title={empty} />}>
        {rows.map((row) => <ListItem key={row}>{row}</ListItem>)}
      </List>
    );
  }

  it("follows its rows as they are filtered, sorted and updated", () => {
    const { rerender } = render(<Named rows={["a", "b", "c", "d"]} />);
    rerender(<Named rows={["b", "d"]} />);
    expect(names()).toEqual(["b", "d"]);
    rerender(<Named rows={["d", "c", "b"]} />);
    expect(names()).toEqual(["d", "c", "b"]);
    rerender(<Named rows={[]} />);
    expect(screen.queryByRole("listitem")).not.toBeInTheDocument();
    rerender(<Named rows={["a"]} />);
    expect(names()).toEqual(["a"]);
  });

  it("swaps between rows and the empty state as rows come and go", () => {
    const { rerender } = render(<Named rows={["a"]} empty="Nothing" />);
    rerender(<Named rows={[]} empty="Nothing" />);
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Nothing" })).toBeInTheDocument();
    rerender(<Named rows={["b", "c"]} empty="Nothing" />);
    expect(names()).toEqual(["b", "c"]);
    expect(screen.queryByText("Nothing")).not.toBeInTheDocument();
  });

  it("drops rows that are not ListItems as soon as they are removed", () => {
    const { rerender } = render(<List><li key="plain">Plain</li><ListItem key="row">Row</ListItem></List>);
    rerender(<List><ListItem key="row">Row</ListItem></List>);
    expect(names()).toEqual(["Row"]);
  });

  it("keeps a row's own state when its neighbours leave and return", async () => {
    function Counter({ name }: { name: string }) {
      const [count, setCount] = useState(0);
      return <ListItem><button type="button" onClick={() => setCount(count + 1)}>{`${name} ${count}`}</button></ListItem>;
    }
    const list = (rows: string[]) => <List>{rows.map((name) => <Counter key={name} name={name} />)}</List>;
    const { rerender } = render(list(["a", "b"]));
    await userEvent.click(screen.getByRole("button", { name: "b 0" }));
    rerender(list(["b"]));
    rerender(list(["a", "b"]));
    expect(names()).toEqual(["a 0", "b 1"]);
  });
});

describe("List rows inside fragments and components", () => {
  function ServiceRow({ name }: { name: string }) {
    return <ListItem>{name}</ListItem>;
  }

  const shapes: [string, (names: string[]) => ReactNode][] = [
    ["a fragment", (names) => <>{names.map((name) => <ListItem key={name}>{name}</ListItem>)}</>],
    ["nested fragments", (names) => <><>{names.map((name) => <ListItem key={name}>{name}</ListItem>)}</></>],
    ["a component per row", (names) => names.map((name) => <ServiceRow key={name} name={name} />)],
  ];

  it.each(shapes)("closes a removed row in %s instead of dropping it", async (_shape, rows) => {
    const finish = holdAnimations();
    const { rerender } = render(<List>{rows(["a", "b", "c"])}</List>);
    rerender(<List>{rows(["a", "c"])}</List>);
    expect(screen.getByText("b")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem").map((row) => row.textContent)).toEqual(["a", "c"]);
    await finish();
    expect(screen.queryByText("b")).not.toBeInTheDocument();
  });

  it("shows the empty state for a fragment without rows", () => {
    render(<List empty={<EmptyState title="Nothing" />}><>{[]}</></List>);
    expect(screen.getByRole("heading", { name: "Nothing" })).toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });
});
