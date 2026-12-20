import {
  Badge,
  Banner,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  StatusDot,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@reidmason/ui";
import { deploys, services, type Deploy, type Service } from "./data";

const serviceTone = { healthy: "success", degraded: "warning", down: "destructive" } as const;
const deployTone = { succeeded: "success", running: "info", failed: "destructive" } as const;

function stats() {
  const count = (status: Service["status"]) => services.filter((s) => s.status === status).length;
  const failed = deploys.filter((d) => d.state === "failed").length;
  return [
    { label: "Services", value: services.length, note: `${count("healthy")} healthy` },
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
        <Badge variant={deployTone[deploy.state]} dot>{deploy.state}</Badge>
      </TableCell>
      <TableCell numeric>{deploy.at}</TableCell>
    </TableRow>
  );
}

export function Dashboard() {
  const down = services.filter((s) => s.status === "down");
  return (
    <>
      {down.length > 0 && (
        <Banner variant="destructive" title="Incident in progress" action={<Button size="sm" variant="outline">View runbook</Button>}>
          {down.map((s) => s.name).join(", ")} is not responding.
        </Banner>
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats().map((stat) => (
          <Card key={stat.label} size="sm">
            <CardHeader>
              <CardDescription>{stat.label}</CardDescription>
              <CardTitle className="text-2xl tabular-nums">{stat.value}</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground">{stat.note}</CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Recent deploys</CardTitle>
            <CardDescription>Latest releases across all services.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table aria-label="Recent deploys">
              <TableHeader>
                <TableRow>
                  <TableHead>Service</TableHead>
                  <TableHead>Version</TableHead>
                  <TableHead>Author</TableHead>
                  <TableHead>State</TableHead>
                  <TableHead numeric>When</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {deploys.map((deploy) => (
                  <DeployRow key={deploy.id} deploy={deploy} />
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Service health</CardTitle>
            <CardDescription>Current status by region.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="grid gap-3">
              {services.map((service) => (
                <li key={service.id} className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2">
                    <StatusDot variant={serviceTone[service.status]} aria-label={service.status} pulse={service.status === "down"} />
                    <span className="font-medium">{service.name}</span>
                  </span>
                  <span className="text-muted-foreground">{service.region}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
