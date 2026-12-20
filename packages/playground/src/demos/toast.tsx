import { Button, SegmentedControl, Toaster, toast } from "@reidmason/ui";
import { useState } from "react";
import { Themed } from "../themed";
export const title = "Toast";

const variants = [
  ["success", "Library synced", "212 episodes matched and 3 new series added."],
  ["error", "Sync failed", "AniList rejected the token. Sign in again to continue."],
  ["info", "Sync scheduled", "Next run in 15 minutes."],
  ["warning", "Session expiring", "Your Plex sign-in expires in 2 days."],
] as const;

const fakeSync = (fail: boolean) =>
  new Promise<number>((resolve, reject) => setTimeout(() => (fail ? reject(new Error("offline")) : resolve(212)), 2500));

function Variants() {
  return (
    <div className="flex flex-wrap gap-2">
      {variants.map(([variant, heading, body]) => (
        <Button key={variant} variant="outline" onClick={() => toast[variant](heading, { description: body })}>
          {variant}
        </Button>
      ))}
      <Button variant="outline" onClick={() => toast("Copied to clipboard")}>default</Button>
    </div>
  );
}

function Behaviours() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="outline"
        onClick={() =>
          toast.success("Series removed", {
            description: "Frieren was removed from your watchlist.",
            action: { label: "Undo", onClick: () => toast.info("Restored") },
          })
        }
      >
        With action
      </Button>
      <Button variant="outline" onClick={() => toast.info("Sticks around", { duration: 15000 })}>Long duration</Button>
      <Button variant="outline" onClick={() => toast.promise(fakeSync(false), { loading: "Syncing library", success: (n) => `Synced ${n} episodes`, error: "Sync failed" })}>
        Promise: resolves
      </Button>
      <Button variant="outline" onClick={() => toast.promise(fakeSync(true), { loading: "Syncing library", success: "Synced", error: "Could not reach Plex" })}>
        Promise: rejects
      </Button>
      <Button variant="outline" onClick={() => { for (const [variant, heading] of variants) toast[variant](heading); }}>
        Stack of four
      </Button>
      <Button variant="ghost" onClick={() => toast.dismiss()}>Dismiss all</Button>
    </div>
  );
}

export default function ToastDemo() {
  const [theme, setTheme] = useState("light");
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm text-muted-foreground">Toasts appear bottom-right (bottom-center on mobile) in:</span>
        <SegmentedControl
          aria-label="Toast theme"
          value={theme}
          onValueChange={setTheme}
          options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }]}
        />
      </div>
      <div className={theme === "dark" ? "dark" : undefined}>
        <Toaster />
      </div>
      <Themed title="Variants">
        <Variants />
      </Themed>
      <Themed title="Action, duration, promise, stacking">
        <Behaviours />
        <p className="mt-4 text-sm text-muted-foreground">
          Hover or focus a toast to pause its countdown. Swipe right to dismiss. Press F8 to jump to the notifications region.
        </p>
      </Themed>
    </>
  );
}
