import {
  Badge,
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
} from "@reidmason/ui";
import { useState } from "react";
import { Themed } from "../themed";
export const title = "Table";

const shows = [
  { title: "Frieren: Beyond Journey's End", season: 1, episodes: 28, status: "Synced" },
  { title: "Dungeon Meshi", season: 1, episodes: 24, status: "Synced" },
  { title: "Kaiju No. 8", season: 1, episodes: 12, status: "Pending" },
  { title: "Apothecary Diaries", season: 2, episodes: 24, status: "Failed" },
  { title: "Solo Leveling", season: 2, episodes: 13, status: "Synced" },
  { title: "Delicious in Dungeon: Specials", season: 1, episodes: 4, status: "Pending" },
] as const;

type Row = (typeof shows)[number];

function StatusBadge({ status }: { status: Row["status"] }) {
  const tone = status === "Synced" ? "success" : status === "Failed" ? "destructive" : "warning";
  return <Badge variant={tone}>{status}</Badge>;
}

function Basic({ density }: { density: "compact" | "comfortable" }) {
  return (
    <Table density={density} aria-label={`Library, ${density}`}>
      <TableCaption>Library sync status</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Title</TableHead>
          <TableHead numeric>Season</TableHead>
          <TableHead numeric>Episodes</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {shows.slice(0, 4).map((s, i) => (
          <TableRow key={s.title} selected={i === 1}>
            <TableCell className="font-medium">{s.title}</TableCell>
            <TableCell numeric>{s.season}</TableCell>
            <TableCell numeric>{s.episodes}</TableCell>
            <TableCell><StatusBadge status={s.status} /></TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={2}>Total</TableCell>
          <TableCell numeric>{shows.slice(0, 4).reduce((n, s) => n + s.episodes, 0)}</TableCell>
          <TableCell />
        </TableRow>
      </TableFooter>
    </Table>
  );
}

function Sortable() {
  const [key, setKey] = useState<"title" | "episodes">("title");
  const [dir, setDir] = useState<SortDirection>("ascending");
  const sorted = [...shows].sort((a, b) => {
    const r = key === "title" ? a.title.localeCompare(b.title) : a.episodes - b.episodes;
    return dir === "ascending" ? r : -r;
  });
  const toggle = (k: typeof key) => {
    if (k === key) setDir(dir === "ascending" ? "descending" : "ascending");
    else {
      setKey(k);
      setDir("ascending");
    }
  };
  return (
    <Table aria-label="Sortable library" stickyHeader containerClassName="max-h-64">
      <TableHeader>
        <TableRow>
          <SortableHead sort={key === "title" ? dir : undefined} onSort={() => toggle("title")}>Title</SortableHead>
          <SortableHead numeric sort={key === "episodes" ? dir : undefined} onSort={() => toggle("episodes")}>Episodes</SortableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sorted.map((s) => (
          <TableRow key={s.title}>
            <TableCell className="font-medium">{s.title}</TableCell>
            <TableCell numeric>{s.episodes}</TableCell>
            <TableCell><StatusBadge status={s.status} /></TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function Empty() {
  return (
    <Table aria-label="Empty audit log">
      <TableHeader>
        <TableRow>
          <TableHead>Time</TableHead>
          <TableHead>Event</TableHead>
          <TableHead numeric>Items</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableEmpty colSpan={3}>No sync events yet. Run a sync to see activity here.</TableEmpty>
      </TableBody>
    </Table>
  );
}

function Narrow() {
  return (
    <Table aria-label="Wide table scrolls" className="min-w-[36rem]">
      <TableHeader>
        <TableRow>
          <TableHead>Time</TableHead>
          <TableHead>Event</TableHead>
          <TableHead>Library</TableHead>
          <TableHead numeric>Items</TableHead>
          <TableHead numeric>Duration</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow><TableCell>09:41</TableCell><TableCell>Scan finished</TableCell><TableCell>Anime</TableCell><TableCell numeric>1,204</TableCell><TableCell numeric>38.2s</TableCell></TableRow>
        <TableRow><TableCell>09:12</TableCell><TableCell>Watched state pushed</TableCell><TableCell>Anime</TableCell><TableCell numeric>17</TableCell><TableCell numeric>2.9s</TableCell></TableRow>
      </TableBody>
    </Table>
  );
}

export default function TableDemoPage() {
  return (
    <>
      <Themed title="Comfortable (with selected row, footer, caption)"><Basic density="comfortable" /></Themed>
      <Themed title="Compact"><Basic density="compact" /></Themed>
      <Themed title="Sortable, sticky header"><Sortable /></Themed>
      <Themed title="Empty"><Empty /></Themed>
      <Themed title="Horizontal scroll"><Narrow /></Themed>
    </>
  );
}
