import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  BulkActionBar,
  Button,
  Checkbox,
  List,
  ListItem,
  SelectAllCheckbox,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  useBulkSelection,
} from "./index";

const ids = ["a", "b", "c"];

function ListHarness({ onSync = () => {} }: { onSync?: (selected: string[]) => void }) {
  const sel = useBulkSelection(ids);
  return (
    <>
      <SelectAllCheckbox selection={sel} aria-label="Select all" />
      <BulkActionBar count={sel.count} onClear={sel.clear}>
        <Button onClick={() => onSync([...sel.selected])}>Sync selected</Button>
      </BulkActionBar>
      <List>
        {ids.map((id) => (
          <ListItem key={id} selected={sel.isSelected(id)}>
            <Checkbox aria-label={`Select ${id}`} checked={sel.isSelected(id)} onCheckedChange={() => sel.toggle(id)} />
          </ListItem>
        ))}
      </List>
    </>
  );
}

function TableHarness() {
  const sel = useBulkSelection(ids);
  return (
    <>
      <BulkActionBar count={sel.count} onClear={sel.clear}>
        <Button>Sync selected</Button>
      </BulkActionBar>
      <Table aria-label="Items">
        <TableHeader>
          <TableRow>
            <TableHead>
              <SelectAllCheckbox selection={sel} aria-label="Select all" />
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {ids.map((id) => (
            <TableRow key={id} selected={sel.isSelected(id)}>
              <TableCell>
                <Checkbox aria-label={`Select ${id}`} checked={sel.isSelected(id)} onCheckedChange={() => sel.toggle(id)} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  );
}

describe("bulk select with List", () => {
  it("shows no action bar until something is selected", () => {
    render(<ListHarness />);
    expect(screen.queryByText(/selected$/)).not.toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Select all" })).toHaveAttribute("aria-checked", "false");
  });

  it("shows the count and an indeterminate select-all for a partial selection", async () => {
    render(<ListHarness />);
    await userEvent.click(screen.getByRole("checkbox", { name: "Select b" }));
    expect(screen.getByRole("status")).toHaveTextContent("1 selected");
    expect(screen.getByRole("checkbox", { name: "Select all" })).toHaveAttribute("aria-checked", "mixed");
  });

  it("select all checks every row, and again clears them", async () => {
    render(<ListHarness />);
    const all = screen.getByRole("checkbox", { name: "Select all" });
    await userEvent.click(all);
    expect(screen.getByRole("status")).toHaveTextContent("3 selected");
    expect(all).toHaveAttribute("aria-checked", "true");
    expect(screen.getAllByRole("listitem").every((li) => li.dataset.selected === "true")).toBe(true);
    await userEvent.click(all);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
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
    await userEvent.click(screen.getByRole("checkbox", { name: "Select c" }));
    await userEvent.click(screen.getByRole("button", { name: "Sync selected" }));
    expect(onSync).toHaveBeenCalledWith(["a", "c"]);
    await userEvent.click(screen.getByRole("button", { name: "Clear selection" }));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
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
    return (
      <>
        <SelectAllCheckbox selection={sel} aria-label={label} />
        <BulkActionBar count={1} aria-label={label} />
      </>
    );
  }

  it("names the select-all checkbox and action bar by default", () => {
    render(<Defaults />);
    expect(screen.getByRole("checkbox", { name: "Select all" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Bulk actions" })).toBeInTheDocument();
  });

  it("lets callers override both names", () => {
    render(<Defaults label="Custom" />);
    expect(screen.getByRole("checkbox", { name: "Custom" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Custom" })).toBeInTheDocument();
  });
});
