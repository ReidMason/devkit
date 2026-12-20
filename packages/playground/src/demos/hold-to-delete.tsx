import { HoldToDelete } from "@reidmason/ui";
import { useState } from "react";
import { Themed } from "../themed";
export const title = "HoldToDelete";

function HoldDemo({ tremor, label }: { tremor?: boolean; label: string }) {
  const [deleted, setDeleted] = useState(0);
  return (
    <div className="flex items-center gap-4">
      <HoldToDelete key={deleted} tremor={tremor} onComplete={() => setTimeout(() => setDeleted(deleted + 1), 400)}>
        {label}
      </HoldToDelete>
      <span className="text-sm text-muted-foreground">deleted {deleted} times</span>
    </div>
  );
}

function HoldSizes() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      {(["sm", "md", "lg"] as const).map((size) => (
        <HoldToDelete key={size} size={size} onComplete={() => {}}>
          Hold ({size})
        </HoldToDelete>
      ))}
    </div>
  );
}

export default function HoldToDeleteDemo() {
  return (
    <Themed title="Hold to delete">
      <div className="grid gap-4">
        <HoldDemo label="Hold to delete" />
        <HoldDemo tremor label="Hold to delete (tremor)" />
        <HoldSizes />
      </div>
    </Themed>
  );
}
