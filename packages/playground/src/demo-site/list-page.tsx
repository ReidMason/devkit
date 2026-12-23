import {
  Avatar,
  Badge,
  BulkHeader,
  Button,
  Chip,
  ChipGroup,
  ConfirmDialog,
  DescriptionDetail,
  DescriptionList,
  DescriptionTerm,
  Dialog,
  DialogBody,
  DialogClose,
  DialogCloseButton,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuItemIcon,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  EmptyState,
  List,
  ListItem,
  ListItemBody,
  ListItemLeading,
  ListItemTrailing,
  Popover,
  PopoverAnchor,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
  SearchInput,
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  StatusDot,
  useBulkSelection,
} from "@reidmason/ui";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  isServiceStatus,
  serviceTone,
  services,
  type Service,
  type ServiceStatus,
} from "./data";

function ServiceSheet({
  service,
  open,
  onOpenChange,
}: {
  service: Service | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        {service ? (
          <>
            <SheetHeader>
              <SheetTitle>{service.name}</SheetTitle>
              <SheetDescription>Owned by {service.owner}</SheetDescription>
            </SheetHeader>
            <SheetBody className="grid content-start gap-2 text-sm">
              <p className="flex items-center gap-2">
                <StatusDot
                  variant={serviceTone[service.status]}
                  aria-label={service.status}
                />
                {service.status}
              </p>
              <DescriptionList>
                <DescriptionTerm>Region</DescriptionTerm>
                <DescriptionDetail className="text-muted-foreground">{service.region}</DescriptionDetail>
              </DescriptionList>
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
        <DialogCloseButton />
        <DialogHeader>
          <DialogTitle>New service</DialogTitle>
          <DialogDescription>
            Register a service so deploys can target it.
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <p className="text-sm text-muted-foreground">
            Services appear in the list once registered.
          </p>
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

function ActivitySheet() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Activity</Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Recent activity</SheetTitle>
          <SheetDescription>Changes across all services.</SheetDescription>
        </SheetHeader>
        <SheetBody className="text-sm text-muted-foreground">
          Nothing has changed in the last hour.
        </SheetBody>
      </SheetContent>
    </Sheet>
  );
}

type SortKey = "name" | "status";

function ViewMenu({
  showOwner,
  onShowOwnerChange,
  sort,
  onSortChange,
}: {
  showOwner: boolean;
  onShowOwnerChange: (value: boolean) => void;
  sort: SortKey;
  onSortChange: (value: SortKey) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">View</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Columns</DropdownMenuLabel>
        <DropdownMenuGroup>
          <DropdownMenuCheckboxItem
            checked={showOwner}
            onCheckedChange={onShowOwnerChange}
          >
            Show owner
          </DropdownMenuCheckboxItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Sort by</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={sort}
          onValueChange={(value) => onSortChange(value as SortKey)}
        >
          <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="status">Status</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Export</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem>
              <DropdownMenuItemIcon aria-hidden>↓</DropdownMenuItemIcon>
              CSV
              <DropdownMenuShortcut>⌘E</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem>JSON</DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const statusOrder = { down: 0, degraded: 1, healthy: 2 } as const;

export function ListPage() {
  const [query, setQuery] = useState("");
  const [detail, setDetail] = useState<Service | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [restartOpen, setRestartOpen] = useState(false);
  const [status, setStatus] = useState<ServiceStatus | undefined>();
  const [showOwner, setShowOwner] = useState(true);
  const [sort, setSort] = useState<SortKey>("name");
  const visible = useMemo(
    () =>
      services
        .filter((service) =>
          service.name.toLowerCase().includes(query.trim().toLowerCase()),
        )
        .filter((service) => !status || service.status === status)
        .sort((a, b) =>
          sort === "name"
            ? a.name.localeCompare(b.name)
            : statusOrder[a.status] - statusOrder[b.status],
        ),
    [query, status, sort],
  );
  const ids = useMemo(() => visible.map((service) => service.id), [visible]);
  const selection = useBulkSelection(ids);
  const bulkHeader = useRef<HTMLDivElement>(null);
  const restarted = useRef(false);

  // Restarting clears the selection, which removes the button that opened the dialog.
  useEffect(() => {
    if (restartOpen || !restarted.current) return;
    restarted.current = false;
    bulkHeader.current?.querySelector<HTMLElement>("[role=checkbox]")?.focus();
  }, [restartOpen]);

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Popover>
          <PopoverAnchor asChild>
            <SearchInput
              aria-label="Search services"
              placeholder="Search services"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="max-w-sm"
            />
          </PopoverAnchor>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="sm">
              About search
            </Button>
          </PopoverTrigger>
          <PopoverContent aria-label="About search" className="grid justify-items-start gap-3">
            <p className="text-sm">
              Search matches service names. Combine it with the status filters
              below.
            </p>
            <PopoverClose asChild>
              <Button size="sm" variant="outline">
                Got it
              </Button>
            </PopoverClose>
          </PopoverContent>
        </Popover>
        <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
          <ViewMenu
            showOwner={showOwner}
            onShowOwnerChange={setShowOwner}
            sort={sort}
            onSortChange={setSort}
          />
          <ActivitySheet />
          <NewServiceDialog />
        </div>
      </div>
      <ChipGroup
        type="single"
        aria-label="Filter by status"
        value={status}
        onValueChange={(value) =>
          setStatus(isServiceStatus(value) ? value : undefined)
        }
      >
        <Chip value="healthy">Healthy</Chip>
        <Chip value="degraded">Degraded</Chip>
        <Chip value="down">Down</Chip>
      </ChipGroup>
      <List
        aria-label="Services"
        header={
          <BulkHeader ref={bulkHeader} selection={selection}>
            <Button size="sm" onClick={() => setRestartOpen(true)}>
              Restart selected
            </Button>
          </BulkHeader>
        }
        empty={
          <EmptyState
            title="No services match"
            description="Try a different search."
          />
        }
      >
        {visible.map((service) => (
          <ListItem
            key={service.id}
            selected={selection.isSelected(service.id)}
            onSelectedChange={() => selection.toggle(service.id)}
            selectLabel={`Select ${service.name}`}
          >
            <ListItemLeading>
              <Avatar name={service.owner} size="sm" />
            </ListItemLeading>
            <ListItemBody>
              <span className="flex items-center gap-2 font-medium text-foreground">
                <StatusDot
                  variant={serviceTone[service.status]}
                  aria-label={service.status}
                />
                {service.name}
              </span>
              <span>
                {showOwner ? `${service.owner} · ` : ""}
                {service.region}
              </span>
            </ListItemBody>
            <ListItemTrailing className="max-sm:flex-col max-sm:items-end">
              <Badge variant={serviceTone[service.status]}>
                {service.status}
              </Badge>
              <Button
                size="sm"
                variant="ghost"
                aria-label={`View ${service.name}`}
                onClick={() => {
                  setDetail(service);
                  setDetailOpen(true);
                }}
              >
                View
              </Button>
            </ListItemTrailing>
          </ListItem>
        ))}
      </List>
      <ServiceSheet service={detail} open={detailOpen} onOpenChange={setDetailOpen} />
      <ConfirmDialog
        open={restartOpen}
        onOpenChange={setRestartOpen}
        title="Restart selected services?"
        description="Selected services restart one at a time."
        confirmLabel="Restart"
        onConfirm={() => {
          restarted.current = true;
          selection.clear();
        }}
      />
    </div>
  );
}
