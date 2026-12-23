import {
  Avatar,
  AvatarGroup,
  Badge,
  Banner,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Progress,
  SegmentedControl,
  SortableHead,
  StatusDot,
  SwapFade,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  Tooltip,
} from "@reidmason/ui";
import { useState } from "react";
import {
  deployTone,
  deploys,
  serviceTone,
  services,
  type Deploy,
  type Service,
} from "./data";

function stats() {
  const count = (status: Service["status"]) =>
    services.filter((s) => s.status === status).length;
  const failed = deploys.filter((d) => d.state === "failed").length;
  return [
    {
      label: "Services",
      value: services.length,
      note: `${count("healthy")} healthy`,
    },
    { label: "Degraded", value: count("degraded"), note: "Needs attention" },
    { label: "Down", value: count("down"), note: "Paging on-call" },
    { label: "Failed deploys", value: failed, note: "Last 24 hours" },
  ];
}

function DeployRow({ deploy }: { deploy: Deploy }) {
  return (
    <TableRow>
      <TableCell className="font-medium">{deploy.service}</TableCell>
      <TableCell>{deploy.version}</TableCell>
      <TableCell>{deploy.author}</TableCell>
      <TableCell>
        <Badge variant={deployTone[deploy.state]} dot>
          {deploy.state}
        </Badge>
      </TableCell>
      <TableCell numeric className="whitespace-nowrap">{deploy.at}</TableCell>
    </TableRow>
  );
}

function DeploysTable({ rows }: { rows: Deploy[] }) {
  const [sort, setSort] = useState<"ascending" | "descending">("descending");
  const sorted = [...rows].sort((a, b) =>
    sort === "ascending" ? a.at.localeCompare(b.at) : b.at.localeCompare(a.at),
  );
  return (
    <Table aria-label="Recent deploys">
      <TableHeader>
        <TableRow>
          <TableHead>Service</TableHead>
          <TableHead>Version</TableHead>
          <TableHead>Author</TableHead>
          <TableHead>State</TableHead>
          <SortableHead
            numeric
            sort={sort}
            onSort={() =>
              setSort(sort === "ascending" ? "descending" : "ascending")
            }
          >
            When
          </SortableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sorted.map((deploy) => (
          <DeployRow key={deploy.id} deploy={deploy} />
        ))}
      </TableBody>
    </Table>
  );
}

export function Dashboard() {
  const down = services.filter((s) => s.status === "down");
  const failedDeploys = deploys.filter((d) => d.state === "failed");
  return (
    <>
      {down.length > 0 && (
        <Banner
          variant="destructive"
          title="Incident in progress"
          action={
            <Tooltip content="Opens the incident runbook">
              <Button size="sm" variant="outline">
                View runbook
              </Button>
            </Tooltip>
          }
        >
          {down.map((s) => s.name).join(", ")} is not responding.
        </Banner>
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats().map((stat) => (
          <Card key={stat.label} size="sm">
            <CardHeader>
              <CardDescription>{stat.label}</CardDescription>
              <CardTitle className="text-2xl tabular-nums">
                {stat.value}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground">
              {stat.note}
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Recent deploys</CardTitle>
            <CardDescription>
              Latest releases across all services.
            </CardDescription>
            <CardAction>
              <SegmentedControl
                aria-label="Time range"
                size="sm"
                defaultValue="24h"
                options={[
                  { value: "24h", label: "24h" },
                  { value: "7d", label: "7d" },
                  { value: "30d", label: "30d" },
                ]}
              />
            </CardAction>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="all">
              <TabsList aria-label="Deploy filter">
                <TabsTrigger value="all" count={deploys.length}>
                  All
                </TabsTrigger>
                <TabsTrigger value="failed" count={failedDeploys.length}>
                  Failed
                </TabsTrigger>
              </TabsList>
              <TabsContent value="all">
                <SwapFade swapKey="all">
                  <DeploysTable rows={deploys} />
                </SwapFade>
              </TabsContent>
              <TabsContent value="failed">
                <SwapFade swapKey="failed">
                  <Text tone="muted">
                    {failedDeploys
                      .map((d) => `${d.service} ${d.version}`)
                      .join(", ")}
                  </Text>
                </SwapFade>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
        <div className="grid content-start gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Service health</CardTitle>
              <CardDescription>Current status by region.</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-3">
                {services.map((service) => (
                  <li
                    key={service.id}
                    className="flex items-center justify-between gap-3"
                  >
                    <span className="inline-flex items-center gap-2">
                      <StatusDot
                        variant={serviceTone[service.status]}
                        aria-label={service.status}
                        pulse={service.status === "down"}
                      />
                      <span className="font-medium">{service.name}</span>
                    </span>
                    <span className="text-muted-foreground">
                      {service.region}
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Deploy capacity</CardTitle>
              <CardDescription>
                Share of the weekly deploy budget used.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Progress label="Weekly budget" showValue value={62} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>On call</CardTitle>
              <CardDescription>Reachable right now.</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center gap-3">
              <Avatar name="Grace Hopper" />
              <AvatarGroup size="sm">
                <Avatar name="Ada Lovelace" />
                <Avatar name="Linus Torvalds" />
                <Avatar name="Alan Turing" />
              </AvatarGroup>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
