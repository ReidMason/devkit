import { BreadcrumbLink, BreadcrumbPage, Breadcrumbs, Button, EmptyState, PageHeader } from "@reidmason/ui";
import { Themed } from "../themed";
export const title = "Layout bits";

const forcedFocus = "ring-2 ring-ring ring-offset-2 ring-offset-background";

function Crumbs() {
  return (
    <div className="grid gap-5">
      <Breadcrumbs>
        <BreadcrumbLink href="#layout-bits">Home</BreadcrumbLink>
        <BreadcrumbLink href="#layout-bits">Libraries</BreadcrumbLink>
        <BreadcrumbPage>Anime</BreadcrumbPage>
      </Breadcrumbs>
      <Breadcrumbs>
        <BreadcrumbLink href="#layout-bits">Home</BreadcrumbLink>
        <BreadcrumbLink href="#layout-bits" className={forcedFocus}>Focused link</BreadcrumbLink>
        <BreadcrumbLink href="#layout-bits" className="text-foreground underline">Hovered link</BreadcrumbLink>
        <BreadcrumbPage>Current</BreadcrumbPage>
      </Breadcrumbs>
      <Breadcrumbs maxItems={3}>
        <BreadcrumbLink href="#layout-bits">Home</BreadcrumbLink>
        <BreadcrumbLink href="#layout-bits">Libraries</BreadcrumbLink>
        <BreadcrumbLink href="#layout-bits">Anime</BreadcrumbLink>
        <BreadcrumbLink href="#layout-bits">Frieren</BreadcrumbLink>
        <BreadcrumbPage>Season 1, episode 12</BreadcrumbPage>
      </Breadcrumbs>
    </div>
  );
}

function Headers() {
  return (
    <div className="grid gap-8">
      <PageHeader
        divided
        breadcrumbs={
          <Breadcrumbs>
            <BreadcrumbLink href="#layout-bits">Home</BreadcrumbLink>
            <BreadcrumbPage>Libraries</BreadcrumbPage>
          </Breadcrumbs>
        }
        title="Libraries"
        description="Everything Plex knows about, matched against AniList."
        actions={
          <>
            <Button variant="outline">Import</Button>
            <Button>Sync all</Button>
          </>
        }
      />
      <PageHeader title="Settings" />
      <PageHeader
        title="A deliberately long page title that has to wrap on narrow screens without breaking the layout"
        description="Actions drop below the title when there is no room."
        actions={<Button variant="secondary">Edit</Button>}
      />
    </div>
  );
}

function Empties() {
  return (
    <div className="grid gap-5">
      <EmptyState
        title="No servers yet"
        description="Connect a Plex server and its libraries will show up here."
        action={
          <>
            <Button>Add server</Button>
            <Button variant="ghost">Read the guide</Button>
          </>
        }
      />
      <EmptyState title="Nothing to review" description="Every title has a confident match." />
      <EmptyState
        size="compact"
        title="No unmatched titles"
        description="New imports that need a manual match will land here."
        action={<Button size="sm" variant="outline">Run a scan</Button>}
      />
      <EmptyState size="compact" title="No results for “frieren”" />
    </div>
  );
}

export default function LayoutBitsDemo() {
  return (
    <>
      <Themed title="Breadcrumbs: plain, states, collapsed"><Crumbs /></Themed>
      <Themed title="PageHeader: full, minimal, long title"><Headers /></Themed>
      <Themed title="EmptyState: full and compact"><Empties /></Themed>
    </>
  );
}
