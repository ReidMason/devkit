import { Alert, Banner, Button } from "@reidmason/ui";
import { useState } from "react";
import { Themed } from "../themed";
export const title = "Alert and Banner";

const variants = [
  ["info", "Heads up", "Sync runs every 15 minutes. Changes can take a moment to show."],
  ["success", "Library synced", "212 episodes matched and 3 new series added."],
  ["warning", "Session expiring", "Your Plex sign-in expires in 2 days."],
  ["destructive", "Sync failed", "AniList rejected the token. Sign in again to continue."],
] as const;

function Dismissible() {
  const [open, setOpen] = useState(true);
  if (!open) return <Button variant="outline" onClick={() => setOpen(true)}>Show alert again</Button>;
  return (
    <Alert variant="info" title="Set up AniList" onDismiss={() => setOpen(false)} action={<Button size="sm">Connect</Button>}>
      Link your account so watch progress can sync both ways.
    </Alert>
  );
}

export default function AlertDemo() {
  return (
    <>
      <Themed title="Alert: variants">
        <div className="grid gap-3">
          {variants.map(([variant, heading, body]) => (
            <Alert key={variant} variant={variant} title={heading}>{body}</Alert>
          ))}
        </div>
      </Themed>
      <Themed title="Alert: title only, description only">
        <div className="grid gap-3">
          <Alert variant="success" title="Saved" />
          <Alert variant="warning">Changes are stored locally until you sign in.</Alert>
        </div>
      </Themed>
      <Themed title="Alert: action and dismiss">
        <div className="grid gap-3">
          <Dismissible />
          <Alert
            variant="destructive"
            title="Plex sign-in expired"
            action={<><Button size="sm" variant="destructive">Sign in again</Button><Button size="sm" variant="ghost">Later</Button></>}
            onDismiss={() => {}}
          >
            Syncing is paused until you reconnect your account.
          </Alert>
          <Alert variant="info" title="A long title that has to wrap on narrow screens without breaking the layout">
            Descriptions wrap too, and the action drops below the text instead of squeezing it.
          </Alert>
        </div>
      </Themed>
      <Themed title="Banner">
        <div className="-mx-4 grid gap-3 sm:-mx-6">
          {variants.map(([variant, heading, body]) => (
            <Banner key={variant} variant={variant} title={heading}>{body}</Banner>
          ))}
          <Banner variant="warning" title="Maintenance tonight" action={<Button size="sm" variant="outline">Details</Button>} onDismiss={() => {}}>
            Expect brief downtime at 02:00 UTC.
          </Banner>
        </div>
      </Themed>
    </>
  );
}
