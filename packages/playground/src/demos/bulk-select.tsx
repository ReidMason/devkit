import {
  BulkActionBar,
  Button,
  Checkbox,
  List,
  ListItem,
  ListItemBody,
  ListItemLeading,
  SelectAllCheckbox,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  useBulkSelection,
} from "@reidmason/ui";
import { Themed } from "../themed";
export const title = "Bulk select";

const rows = [
  { id: "a", title: "Frieren: Beyond Journey's End", detail: "Season 1" },
  { id: "b", title: "Dungeon Meshi", detail: "Season 1" },
  { id: "c", title: "Mushishi", detail: "2 episodes need review" },
];
const ids = rows.map((r) => r.id);

function ListExample() {
  const sel = useBulkSelection(ids);
  return (
    <div className="grid gap-3">
      <div className="flex items-center gap-3">
        <SelectAllCheckbox selection={sel} aria-label="Select all" />
        <span className="text-sm text-muted-foreground">Select all</span>
      </div>
      <BulkActionBar count={sel.count} onClear={sel.clear}>
        <Button size="sm">Sync selected</Button>
      </BulkActionBar>
      <List aria-label="Sync changes">
        {rows.map((row) => (
          <ListItem key={row.id} selected={sel.isSelected(row.id)}>
            <ListItemLeading>
              <Checkbox aria-label={`Select ${row.title}`} checked={sel.isSelected(row.id)} onCheckedChange={() => sel.toggle(row.id)} />
            </ListItemLeading>
            <ListItemBody>
              <span className="font-medium text-foreground">{row.title}</span>
              <span>{row.detail}</span>
            </ListItemBody>
          </ListItem>
        ))}
      </List>
    </div>
  );
}

function TableExample() {
  const sel = useBulkSelection(ids);
  return (
    <div className="grid gap-3">
      <BulkActionBar count={sel.count} onClear={sel.clear}>
        <Button size="sm">Sync selected</Button>
      </BulkActionBar>
      <Table aria-label="Sync changes table">
        <TableHeader>
          <TableRow>
            <TableHead className="w-10">
              <SelectAllCheckbox selection={sel} aria-label="Select all" />
            </TableHead>
            <TableHead>Title</TableHead>
            <TableHead>Detail</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id} selected={sel.isSelected(row.id)}>
              <TableCell>
                <Checkbox aria-label={`Select ${row.title}`} checked={sel.isSelected(row.id)} onCheckedChange={() => sel.toggle(row.id)} />
              </TableCell>
              <TableCell>{row.title}</TableCell>
              <TableCell>{row.detail}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export default function BulkSelectDemo() {
  return (
    <>
      <Themed title="Bulk select: List"><ListExample /></Themed>
      <Themed title="Bulk select: Table"><TableExample /></Themed>
    </>
  );
}
