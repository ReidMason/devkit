import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import {
  SortableHead,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableEmpty,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  type SortDirection,
} from "./index";

function Sample({ rows = 2, ...props }: Partial<React.ComponentProps<typeof Table>> & { rows?: number }) {
  return (
    <Table aria-label="Episodes" {...props}>
      <TableCaption>Latest syncs</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Title</TableHead>
          <TableHead numeric>Episodes</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows === 0 ? (
          <TableEmpty colSpan={2}>Nothing synced yet</TableEmpty>
        ) : (
          Array.from({ length: rows }, (_, i) => (
            <TableRow key={i} selected={i === 1}>
              <TableCell>Show {i}</TableCell>
              <TableCell numeric>{12 + i}</TableCell>
            </TableRow>
          ))
        )}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell>Total</TableCell>
          <TableCell numeric>25</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}

describe("Table", () => {
  it("exposes native table semantics", () => {
    render(<Sample />);
    const table = screen.getByRole("table", { name: "Episodes" });
    expect(within(table).getAllByRole("columnheader")).toHaveLength(2);
    expect(within(table).getAllByRole("row")).toHaveLength(4);
    expect(within(table).getByText("Latest syncs").tagName).toBe("CAPTION");
  });

  it("scrolls in a focusable labelled region", async () => {
    render(<Sample />);
    const region = screen.getByRole("region", { name: "Episodes" });
    await userEvent.tab();
    expect(region).toHaveFocus();
  });

  it("right-aligns numeric cells with tabular figures", () => {
    render(<Sample />);
    expect(screen.getByRole("columnheader", { name: "Episodes" })).toHaveClass("text-right", "tabular-nums");
    expect(screen.getByRole("cell", { name: "12" })).toHaveClass("text-right", "tabular-nums");
    expect(screen.getByRole("cell", { name: "Show 0" })).not.toHaveClass("text-right");
  });

  it("marks the selected row", () => {
    render(<Sample />);
    const rows = screen.getAllByRole("row");
    expect(rows[2]).toHaveAttribute("data-state", "selected");
    expect(rows[1]).not.toHaveAttribute("data-state");
  });

  it("sets density through cell spacing", () => {
    render(<Sample density="compact" />);
    expect(screen.getByRole("table")).toHaveClass("[--cell-py:0.375rem]");
  });

  it("flags sticky headers and merges container classes", () => {
    render(<Sample stickyHeader containerClassName="max-h-40" />);
    expect(screen.getByRole("table")).toHaveAttribute("data-sticky-header", "true");
    expect(screen.getByRole("region")).toHaveClass("max-h-40");
  });

  it("renders the empty slot spanning all columns", () => {
    render(<Sample rows={0} />);
    expect(screen.getByRole("cell", { name: "Nothing synced yet" })).toHaveAttribute("colspan", "2");
  });
});

function Sortable() {
  const [dir, setDir] = useState<SortDirection | undefined>();
  return (
    <Table aria-label="Sortable">
      <TableHeader>
        <TableRow>
          <SortableHead
            sort={dir}
            onSort={() => setDir((d) => (d === "ascending" ? "descending" : "ascending"))}
          >
            Title
          </SortableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
    </Table>
  );
}

describe("SortableHead", () => {
  it("starts unsorted and cycles aria-sort on click", async () => {
    render(<Sortable />);
    const head = screen.getByRole("columnheader", { name: /Title/ });
    expect(head).toHaveAttribute("aria-sort", "none");
    await userEvent.click(within(head).getByRole("button"));
    expect(head).toHaveAttribute("aria-sort", "ascending");
    await userEvent.click(within(head).getByRole("button"));
    expect(head).toHaveAttribute("aria-sort", "descending");
  });

  it("sorts from the keyboard", async () => {
    render(<Sortable />);
    await userEvent.tab();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Title" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(screen.getByRole("columnheader", { name: /Title/ })).toHaveAttribute("aria-sort", "ascending");
    await userEvent.keyboard(" ");
    expect(screen.getByRole("columnheader", { name: /Title/ })).toHaveAttribute("aria-sort", "descending");
  });

  it("shows the direction icon state and hides it from assistive tech", () => {
    const { container } = render(
      <Table>
        <TableHeader>
          <TableRow>
            <SortableHead sort="descending" onSort={() => {}}>
              Title
            </SortableHead>
          </TableRow>
        </TableHeader>
      </Table>,
    );
    const icon = container.querySelector("svg");
    expect(icon).toHaveAttribute("data-sort", "descending");
    expect(icon).toHaveAttribute("aria-hidden", "true");
  });

  it("sits on the card surface with the card radius", () => {
    render(<Sample />);
    const container = screen.getByRole("region", { name: "Episodes" });
    expect(container).toHaveClass("bg-card", "rounded-xl");
    expect(container).not.toHaveClass("bg-background");
  });
});
