import {
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Heading,
  InlineCode,
  List,
  ListItem,
  ListItemBody,
  ListItemTrailing,
  SegmentedControl,
  Separator,
  StatusDot,
  SwapFade,
  Text,
  TextLink,
} from "@reidmason/ui";
import { useState } from "react";
import { overview, recentChanges, type RecentChange } from "./data";

type Filter = "all" | RecentChange["kind"];

function isFilter(value: string): value is Filter {
  return value === "all" || value === "updated" || value === "new";
}

export function OverviewPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const changes = recentChanges.filter(
    (change) => filter === "all" || change.kind === filter,
  );

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card size="sm">
          <CardHeader>
            <CardDescription>Plex account</CardDescription>
            <CardTitle className="text-xl">{overview.plexAccount}</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge variant="success" dot>
              Connected
            </Badge>
          </CardContent>
        </Card>
        <Card size="sm">
          <CardHeader>
            <CardDescription>Media sources</CardDescription>
            <CardTitle className="text-xl">1 server</CardTitle>
          </CardHeader>
          <CardContent>
            <TextLink href="#/overview">Manage servers</TextLink>
          </CardContent>
        </Card>
      </div>
      <Card size="sm">
        <CardContent className="flex items-center gap-3">
          <StatusDot variant="success" aria-label="Connected" />
          <InlineCode>{overview.serverUrl}</InlineCode>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Sync activity</CardTitle>
          <CardDescription>
            Scheduled · Apply · Succeeded · 3 written · {overview.lastSync}
          </CardDescription>
          <CardAction>
            <Button>Sync now</Button>
          </CardAction>
        </CardHeader>
        <CardContent className="grid gap-4">
          <Text tone="muted">Next scheduled run {overview.nextSync}</Text>
          <Separator />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Heading level={3}>Recent changes</Heading>
            <SegmentedControl
              aria-label="Change kind"
              size="sm"
              value={filter}
              onValueChange={(value) => isFilter(value) && setFilter(value)}
              options={[
                { value: "all", label: "All" },
                { value: "updated", label: "Updated" },
                { value: "new", label: "New" },
              ]}
            />
          </div>
          <SwapFade swapKey={filter}>
            <List aria-label="Recent changes">
              {changes.map((change) => (
                <ListItem key={change.title}>
                  <ListItemBody>
                    <span className="truncate">{change.title}</span>
                  </ListItemBody>
                  <ListItemTrailing className="text-muted-foreground tabular-nums">
                    {change.change}
                  </ListItemTrailing>
                </ListItem>
              ))}
            </List>
          </SwapFade>
          <TextLink href="#/overview">View audit log</TextLink>
        </CardContent>
      </Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Text tone="muted">
          Changed accounts or servers? Walk through setup again.
        </Text>
        <Button variant="outline">Run setup again</Button>
      </div>
    </>
  );
}
