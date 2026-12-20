import { Badge, StatusDot } from "@reidmason/ui";
import { useState } from "react";
import { Themed } from "../themed";
export const title = "Badge and StatusDot";

const variants = ["neutral", "primary", "tertiary", "success", "warning", "info", "destructive"] as const;

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 8.5l3.5 3.5L13 4.5" />
    </svg>
  );
}

function Tags() {
  const [tags, setTags] = useState(["anime", "airing", "4k", "watchlist"]);
  return (
    <div className="flex flex-wrap items-center gap-2">
      {tags.map((tag) => (
        <Badge key={tag} variant="primary" onRemove={() => setTags((t) => t.filter((x) => x !== tag))}>
          {tag}
        </Badge>
      ))}
      {tags.length === 0 && <span className="text-sm text-muted-foreground">No tags left</span>}
    </div>
  );
}

export default function BadgeDemoPage() {
  return (
    <>
      <Themed title="Badge: subtle">
        <div className="grid gap-3">
          {(["md", "sm"] as const).map((size) => (
            <div key={size} className="flex flex-wrap items-center gap-2">
              {variants.map((v) => (
                <Badge key={v} variant={v} size={size}>{v}</Badge>
              ))}
            </div>
          ))}
        </div>
      </Themed>
      <Themed title="Badge: solid">
        <div className="grid gap-3">
          {(["md", "sm"] as const).map((size) => (
            <div key={size} className="flex flex-wrap items-center gap-2">
              {variants.map((v) => (
                <Badge key={v} variant={v} appearance="solid" size={size}>{v}</Badge>
              ))}
            </div>
          ))}
        </div>
      </Themed>
      <Themed title="Badge: dot and icon">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="success" dot>Synced</Badge>
          <Badge variant="warning" dot>Queued 12</Badge>
          <Badge variant="destructive" dot>Failed</Badge>
          <Badge variant="info" icon={<CheckIcon />}>Imported 248</Badge>
          <Badge variant="success" appearance="solid" icon={<CheckIcon />}>Done</Badge>
          <Badge variant="primary" appearance="solid" dot size="sm">Live</Badge>
        </div>
      </Themed>
      <Themed title="Badge: removable">
        <div className="grid gap-3">
          <Tags />
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="neutral" size="sm" onRemove={() => {}}>sm</Badge>
            <Badge variant="tertiary" appearance="solid" onRemove={() => {}}>solid</Badge>
          </div>
        </div>
      </Themed>
      <Themed title="StatusDot">
        <div className="grid gap-3 text-sm">
          <div className="flex flex-wrap items-center gap-4">
            {variants.map((v) => (
              <span key={v} className="inline-flex items-center gap-2">
                <StatusDot variant={v} /> {v}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-2"><StatusDot variant="success" pulse /> Plex connected</span>
            <span className="inline-flex items-center gap-2"><StatusDot variant="warning" pulse size="sm" /> Syncing</span>
            <span className="inline-flex items-center gap-2"><StatusDot variant="destructive" size="sm" /> Offline</span>
            <StatusDot variant="success" pulse aria-label="Server online" />
          </div>
        </div>
      </Themed>
    </>
  );
}
