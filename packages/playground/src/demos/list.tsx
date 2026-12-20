import { Badge, Button, Checkbox, EmptyState, List, ListItem, ListItemBody, ListItemLeading, ListItemTrailing } from "@reidmason/ui";
import { Themed } from "../themed";
export const title = "List";

const rows = [
  { id: "a", title: "Frieren: Beyond Journey's End", detail: "Season 1 mapped to AniList 154587", selected: true },
  { id: "b", title: "Dungeon Meshi", detail: "Season 1 mapped to AniList 153518", selected: false },
  { id: "c", title: "Mushishi", detail: "2 episodes need review", selected: false },
];

function Rows() {
  return (
    <List aria-label="Sync changes">
      {rows.map((row) => (
        <ListItem key={row.id} selected={row.selected}>
          <ListItemLeading>
            <Checkbox aria-label={`Select ${row.title}`} defaultChecked={row.selected} />
          </ListItemLeading>
          <ListItemBody>
            <span className="font-medium text-foreground">{row.title}</span>
            <span>{row.detail}</span>
          </ListItemBody>
          <ListItemTrailing>
            <Badge>Changed</Badge>
            <Button size="sm" variant="ghost">Skip</Button>
          </ListItemTrailing>
        </ListItem>
      ))}
    </List>
  );
}

export default function ListDemo() {
  return (
    <>
      <Themed title="List: leading, body, trailing, selected"><Rows /></Themed>
      <Themed title="List: empty">
        <List empty={<EmptyState title="Nothing skipped" description="Titles you skip will show up here." />} />
      </Themed>
    </>
  );
}
