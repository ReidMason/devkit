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
    <List
      aria-label="Sync changes"
      header={
        <BulkHeader selection={sel}>
          <Button size="sm">Sync selected</Button>
        </BulkHeader>
      }
    >
      {rows.map((row) => (
        <ListItem key={row.id} selected={sel.isSelected(row.id)} onSelectedChange={() => sel.toggle(row.id)} selectLabel={`Select ${row.title}`}>
          <ListItemBody>
            <span className="font-medium text-foreground">{row.title}</span>
            <span>{row.detail}</span>
          </ListItemBody>
          <ListItemTrailing>
            <Button size="sm" variant="ghost">Skip</Button>
          </ListItemTrailing>
        </ListItem>
      ))}
    </List>
  );
}

function TableExample() {
  const sel = useBulkSelection(ids);
  return (
    <Table aria-label="Sync changes table">
      <TableHeader>
        <TableRow>
          <TableHead colSpan={3} className="p-0">
            <BulkHeader selection={sel}>
              <Button size="sm">Sync selected</Button>
            </BulkHeader>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id} selected={sel.isSelected(row.id)}>
            <TableCell className="w-10">
              <Checkbox aria-label={`Select ${row.title}`} checked={sel.isSelected(row.id)} onCheckedChange={() => sel.toggle(row.id)} />
            </TableCell>
            <TableCell>{row.title}</TableCell>
            <TableCell>{row.detail}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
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
