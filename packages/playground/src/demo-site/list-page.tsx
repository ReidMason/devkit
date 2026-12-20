import {
  Badge,
  BulkHeader,
  Button,
  ConfirmDialog,
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  EmptyState,
  List,
  ListItem,
  ListItemBody,
  ListItemTrailing,
  SearchInput,
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  StatusDot,
  useBulkSelection,
} from "@reidmason/ui";
import { useMemo, useState } from "react";
import { services, type Service } from "./data";

const statusVariant = { healthy: "success", degraded: "warning", down: "destructive" } as const;

function ServiceSheet({ service, onClose }: { service: Service | null; onClose: () => void }) {
  return (
    <Sheet open={service !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent>
        {service ? (
          <>
            <SheetHeader>
              <SheetTitle>{service.name}</SheetTitle>
              <SheetDescription>Owned by {service.owner}</SheetDescription>
            </SheetHeader>
            <SheetBody className="grid gap-2 text-sm">
              <p className="flex items-center gap-2">
                <StatusDot variant={statusVariant[service.status]} aria-label={service.status} />
                {service.status}
              </p>
              <p className="text-muted-foreground">Region {service.region}</p>
            </SheetBody>
            <SheetFooter>
              <SheetClose asChild>
                <Button variant="outline">Close</Button>
              </SheetClose>
            </SheetFooter>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

function NewServiceDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>New service</Button>
      </DialogTrigger>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>New service</DialogTitle>
          <DialogDescription>Register a service so deploys can target it.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <p className="text-sm text-muted-foreground">Services appear in the list once registered.</p>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button>Register</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ListPage() {
  const [query, setQuery] = useState("");
  const [detail, setDetail] = useState<Service | null>(null);
  const [restartOpen, setRestartOpen] = useState(false);
  const visible = useMemo(
    () => services.filter((service) => service.name.toLowerCase().includes(query.trim().toLowerCase())),
    [query],
  );
  const ids = useMemo(() => visible.map((service) => service.id), [visible]);
  const selection = useBulkSelection(ids);

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <SearchInput
          aria-label="Search services"
          placeholder="Search services"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="max-w-sm"
        />
        <div className="ml-auto">
          <NewServiceDialog />
        </div>
      </div>
      <List
        aria-label="Services"
        header={
          <BulkHeader selection={selection}>
            <Button size="sm" onClick={() => setRestartOpen(true)}>
              Restart selected
            </Button>
          </BulkHeader>
        }
        empty={<EmptyState title="No services match" description="Try a different search." />}
      >
        {visible.map((service) => (
          <ListItem
            key={service.id}
            selected={selection.isSelected(service.id)}
            onSelectedChange={() => selection.toggle(service.id)}
            selectLabel={`Select ${service.name}`}
          >
            <ListItemBody>
              <span className="flex items-center gap-2 font-medium text-foreground">
                <StatusDot variant={statusVariant[service.status]} aria-label={service.status} />
                {service.name}
              </span>
              <span>
                {service.owner} · {service.region}
              </span>
            </ListItemBody>
            <ListItemTrailing>
              <Badge variant={statusVariant[service.status]}>{service.status}</Badge>
              <Button size="sm" variant="ghost" aria-label={`View ${service.name}`} onClick={() => setDetail(service)}>
                View
              </Button>
            </ListItemTrailing>
          </ListItem>
        ))}
      </List>
      <ServiceSheet service={detail} onClose={() => setDetail(null)} />
      <ConfirmDialog
        open={restartOpen}
        onOpenChange={setRestartOpen}
        title="Restart selected services?"
        description="Selected services restart one at a time."
        confirmLabel="Restart"
        onConfirm={() => {
          selection.clear();
        }}
      />
    </div>
  );
}
