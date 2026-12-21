import {
  Alert,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  SelectAllCheckbox,
  Skeleton,
  SkeletonAvatar,
  SkeletonText,
  Spinner,
  Table,
  TableBody,
  TableCaption,
  TableEmpty,
  TableFooter,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Toaster,
  toast,
  useBulkSelection,
} from "@reidmason/ui";
import { deploys } from "./data";

function StateCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function LoadingDeploys() {
  return (
    <div className="grid gap-4" aria-busy>
      <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
        <Spinner size="sm" label="Loading deploys" /> Fetching latest deploys
      </p>
      {deploys.map((deploy) => (
        <div key={deploy.id} className="flex items-center gap-3">
          <SkeletonAvatar size="sm" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-1/3" />
            <SkeletonText lines={1} />
          </div>
        </div>
      ))}
    </div>
  );
}

function NoResultsTable() {
  const selection = useBulkSelection<string>([]);
  return (
    <Table>
      <TableCaption>Filtered by author Grace, last 7 days.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead className="w-10">
            <SelectAllCheckbox selection={selection} />
          </TableHead>
          <TableHead>Service</TableHead>
          <TableHead>Version</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableEmpty colSpan={3}>No deploys match these filters.</TableEmpty>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={3}>0 of {deploys.length} deploys</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}

export function StatesPage() {
  const failed = deploys.find((deploy) => deploy.state === "failed");
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <StateCard
        title="Loading"
        description="Skeleton rows and a spinner while deploys load."
      >
        <LoadingDeploys />
      </StateCard>
      <StateCard
        title="Empty"
        description="A new service with nothing to show yet."
      >
        <EmptyState
          title="No deploys yet"
          description="Deploys for this service will show up here once the first one runs."
          action={<Button size="sm">Trigger deploy</Button>}
        />
      </StateCard>
      <StateCard
        title="No results"
        description="A filtered table with nothing to show."
      >
        <NoResultsTable />
      </StateCard>
      <StateCard
        title="Error"
        description="Something went wrong and the user needs to act."
      >
        <div className="grid gap-3">
          <Alert
            variant="destructive"
            title="Deploy failed"
            action={
              <Button size="sm" variant="outline">
                Retry
              </Button>
            }
          >
            {failed
              ? `${failed.service} ${failed.version} did not finish. Check the logs and retry.`
              : "The deploy did not finish."}
          </Alert>
          <Alert variant="warning" title="Degraded service">
            billing is responding slowly in us-east.
          </Alert>
        </div>
      </StateCard>
      <StateCard
        title="Feedback"
        description="Transient confirmation after an action."
      >
        <Toaster />
        <Button
          variant="outline"
          onClick={() =>
            toast.success("Deploy queued", {
              description: "api-gateway v2.15.0 is next in line.",
            })
          }
        >
          Trigger toast
        </Button>
      </StateCard>
    </div>
  );
}
