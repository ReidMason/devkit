import { Button, Progress, Skeleton, SkeletonAvatar, SkeletonText, Spinner } from "@reidmason/ui";
import { useEffect, useState } from "react";
import { Themed } from "../themed";
export const title = "Progress & Skeleton";

const tones = ["primary", "success", "warning", "destructive"] as const;
const sizes = ["sm", "md", "lg"] as const;

function ProgressDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      {tones.map((tone, i) => (
        <Progress key={tone} tone={tone} value={25 + i * 25} label={`Tone: ${tone}`} showValue />
      ))}
      {sizes.map((size) => (
        <Progress key={size} size={size} value={60} aria-label={`Size ${size}`} />
      ))}
      <Progress label="Syncing library" />
      <Progress tone="success" label="Checking for updates" size="sm" />
      <Progress value={0} label="Queued" showValue />
      <Progress value={100} tone="success" label="Done" showValue />
    </div>
  );
}

function LiveDemo() {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setValue((v) => (v >= 12 ? 0 : v + 1)), 900);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="w-full max-w-md">
      <Progress value={value} max={12} label="Importing episodes" showValue formatValue={(v, m) => `${v} of ${m}`} />
    </div>
  );
}

function SpinnerDemo() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      {sizes.map((size) => (
        <span key={size} className="inline-flex items-center gap-2 text-sm text-muted-foreground">
          <Spinner size={size} label={`Loading ${size}`} /> {size}
        </span>
      ))}
      <span className="inline-flex items-center gap-2 text-sm text-primary">
        <Spinner /> Inherits current colour
      </span>
      <Button loading>Saving</Button>
    </div>
  );
}

function SkeletonDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6" aria-busy>
      <div className="flex items-center gap-3">
        <SkeletonAvatar size="lg" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      </div>
      <SkeletonText lines={3} />
      <Skeleton className="h-32 w-full rounded-lg" />
      <div className="flex items-center gap-3">
        <SkeletonAvatar size="sm" />
        <SkeletonAvatar size="md" />
        <SkeletonText lines={1} className="flex-1" />
      </div>
    </div>
  );
}

export default function ProgressSkeletonDemoPage() {
  return (
    <>
      <Themed title="Progress"><ProgressDemo /></Themed>
      <Themed title="Progress: live"><LiveDemo /></Themed>
      <Themed title="Spinner"><SpinnerDemo /></Themed>
      <Themed title="Skeleton"><SkeletonDemo /></Themed>
    </>
  );
}
