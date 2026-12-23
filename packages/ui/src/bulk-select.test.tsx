import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  BulkHeader,
  Button,
  Checkbox,
  List,
  ListItem,
  ListItemBody,
  ListItemTrailing,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  useBulkSelection,
} from "./index";
import { holdAnimations } from "./test-animations";

const ids = ["a", "b", "c"];

function ListHarness({ onSync = () => {} }: { onSync?: (selected: string[]) => void }) {
  const sel = useBulkSelection(ids);
  return (
    <List
      aria-label="Items"
      header={
        <BulkHeader selection={sel}>
          <Button size="sm" onClick={() => onSync([...sel.selected])}>
            Sync selected
          </Button>
        </BulkHeader>
      }
    >
      {ids.map((id) => (
        <ListItem key={id} selected={sel.isSelected(id)} onSelectedChange={() => sel.toggle(id)} selectLabel={`Select ${id}`}>
          <ListItemBody>Item {id}</ListItemBody>
          <ListItemTrailing>
            <Button size="sm" variant="ghost">
              Skip {id}
            </Button>
          </ListItemTrailing>
        </ListItem>
      ))}
    </List>
  );
}

function TableHarness() {
  const sel = useBulkSelection(ids);
  return (
    <Table aria-label="Items">
      <TableHeader>
        <TableRow>
          <TableHead colSpan={2} className="p-0">
            <BulkHeader selection={sel}>
              <Button size="sm">Sync selected</Button>
            </BulkHeader>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {ids.map((id) => (
          <TableRow key={id} selected={sel.isSelected(id)}>
            <TableCell>
              <Checkbox aria-label={`Select ${id}`} checked={sel.isSelected(id)} onCheckedChange={() => sel.toggle(id)} />
            </TableCell>
            <TableCell>Item {id}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

describe("bulk select with List", () => {
  it("keeps select-all in a header attached to the list, with no actions until something is selected", () => {
    render(<ListHarness />);
    expect(screen.getByRole("status")).toHaveTextContent("Select all");
    expect(screen.getByRole("checkbox", { name: "Select all" })).toHaveAttribute("aria-checked", "false");
    expect(screen.queryByRole("button", { name: "Sync selected" })).not.toBeInTheDocument();
    const header = screen.getByRole("region", { name: "Bulk actions" });
    expect(header.closest("[data-slot=list-header]")).toBeInTheDocument();
  });

  it("swaps the header in place to the count and an indeterminate select-all", async () => {
    render(<ListHarness />);
    await userEvent.click(screen.getByRole("checkbox", { name: "Select b" }));
    expect(screen.getByRole("status")).toHaveTextContent("1 selected");
    expect(screen.getByRole("checkbox", { name: "Select all" })).toHaveAttribute("aria-checked", "mixed");
    expect(screen.getByRole("button", { name: "Sync selected" })).toBeInTheDocument();
  });

  it("clicking anywhere on a row toggles it", async () => {
    render(<ListHarness />);
    await userEvent.click(screen.getByText("Item b"));
    expect(screen.getByRole("checkbox", { name: "Select b" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getAllByRole("listitem")[1]).toHaveAttribute("data-selected", "true");
    await userEvent.click(screen.getByText("Item b"));
    expect(screen.getByRole("checkbox", { name: "Select b" })).toHaveAttribute("aria-checked", "false");
  });

  it("toggles a row from the keyboard", async () => {
    render(<ListHarness />);
    await userEvent.tab();
    await userEvent.tab();
    expect(screen.getByRole("checkbox", { name: "Select a" })).toHaveFocus();
    await userEvent.keyboard(" ");
    expect(screen.getByRole("checkbox", { name: "Select a" })).toHaveAttribute("aria-checked", "true");
  });

  it("clicking the select-all label toggles everything", async () => {
    render(<ListHarness />);
    await userEvent.click(screen.getByText("Select all"));
    expect(screen.getByRole("status")).toHaveTextContent("3 selected");
    expect(screen.getAllByRole("listitem").every((li) => li.dataset.selected === "true")).toBe(true);
    await userEvent.click(screen.getByText("3 selected"));
    expect(screen.getByRole("status")).toHaveTextContent("Select all");
  });

  it("completes a partial selection when select-all is clicked", async () => {
    render(<ListHarness />);
    await userEvent.click(screen.getByRole("checkbox", { name: "Select a" }));
    await userEvent.click(screen.getByRole("checkbox", { name: "Select all" }));
    expect(screen.getByRole("status")).toHaveTextContent("3 selected");
  });

  it("runs actions against the selection and clears it", async () => {
    const onSync = vi.fn();
    render(<ListHarness onSync={onSync} />);
    await userEvent.click(screen.getByRole("checkbox", { name: "Select a" }));
    await userEvent.click(screen.getByText("Item c"));
    await userEvent.click(screen.getByRole("button", { name: "Sync selected" }));
    expect(onSync).toHaveBeenCalledWith(["a", "c"]);
    await userEvent.click(screen.getByRole("button", { name: "Clear selection" }));
    expect(screen.getByRole("status")).toHaveTextContent("Select all");
  });

  it("does not toggle a row when its own action is used", async () => {
    render(<ListHarness />);
    await userEvent.click(screen.getByRole("button", { name: "Skip a" }));
    expect(screen.getByRole("checkbox", { name: "Select a" })).toHaveAttribute("aria-checked", "false");
  });
});

describe("bulk actions leaving", () => {
  it("are out of reach until they have gone", async () => {
    const finish = holdAnimations();
    render(<ListHarness />);
    await userEvent.click(screen.getByRole("checkbox", { name: "Select b" }));
    await finish();
    await userEvent.click(screen.getByRole("checkbox", { name: "Select b" }));
    expect(screen.getByText("Sync selected").closest("[inert]")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Sync selected" })).not.toBeInTheDocument();
    await finish();
    expect(screen.queryByText("Sync selected")).not.toBeInTheDocument();
  });
});

describe("bulk select with Table", () => {
  it("select all marks every row selected", async () => {
    render(<TableHarness />);
    await userEvent.click(screen.getByRole("checkbox", { name: "Select all" }));
    const rows = within(screen.getByRole("table")).getAllByRole("row").slice(1);
    expect(rows.every((r) => r.dataset.state === "selected")).toBe(true);
    expect(screen.getByRole("status")).toHaveTextContent("3 selected");
  });

  it("is indeterminate for a partial selection", async () => {
    render(<TableHarness />);
    await userEvent.click(screen.getByRole("checkbox", { name: "Select c" }));
    expect(screen.getByRole("checkbox", { name: "Select all" })).toHaveAttribute("aria-checked", "mixed");
  });
});

describe("useBulkSelection", () => {
  it("drops selected ids that are no longer present", async () => {
    function Harness({ list }: { list: string[] }) {
      const sel = useBulkSelection(list);
      return (
        <>
          <button onClick={() => sel.toggle("c")}>pick</button>
          <output>{sel.count}</output>
        </>
      );
    }
    const { rerender } = render(<Harness list={ids} />);
    await userEvent.click(screen.getByRole("button", { name: "pick" }));
    expect(screen.getByRole("status")).toHaveTextContent("1");
    rerender(<Harness list={["a", "b"]} />);
    expect(screen.getByRole("status")).toHaveTextContent("0");
  });
});

describe("bulk select accessible names", () => {
  function Defaults({ label }: { label?: string }) {
    const sel = useBulkSelection(ids);
    return <BulkHeader selection={sel} aria-label={label} />;
  }

  it("names the select-all checkbox and header region by default", () => {
    render(<Defaults />);
    expect(screen.getByRole("checkbox", { name: "Select all" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Bulk actions" })).toBeInTheDocument();
  });

  it("lets callers override the region name", () => {
    render(<Defaults label="Custom" />);
    expect(screen.getByRole("region", { name: "Custom" })).toBeInTheDocument();
  });
});
