import { useContext, useLayoutEffect, type ComponentProps, type ReactNode, type Ref } from "react";
import { Checkbox } from "./checkbox";
import { cn } from "./cn";
import { RowContext, useListRows } from "./list-rows";
import { Reveal, useReveal } from "./reveal";

export type ListProps = ComponentProps<"ul"> & { empty?: ReactNode; header?: ReactNode };

export function List({ empty, header, className, children, ref, ...props }: ListProps) {
  const { rows, closesWhole, removeAll } = useListRows(children, Boolean(empty));
  const reveal = useReveal({ show: !closesWhole, onHidden: removeAll, ref: header ? undefined : (ref as Ref<HTMLElement>) });
  const list = (
    <ul
      data-slot="list"
      className={cn(
        "divide-y divide-border overflow-hidden bg-card text-foreground",
        header ? "rounded-b-3xl" : "rounded-3xl shadow-lift in-data-[slot=card]:shadow-none",
        className,
      )}
      {...props}
      {...(header ? { ref } : reveal.props)}
    >
      {rows}
    </ul>
  );
  const frame = header ? (
    <div data-slot="list-frame" {...reveal.props} className="rounded-3xl bg-card shadow-lift in-data-[slot=card]:shadow-none">
      <div data-slot="list-header" className="sticky top-0 z-10 rounded-t-3xl border-b border-border bg-muted">
        {header}
      </div>
      {list}
    </div>
  ) : (
    list
  );
  if (!empty) return frame;
  return (
    <div data-slot="list-root">
      {reveal.present && frame}
      <Reveal show={closesWhole}>{empty}</Reveal>
    </div>
  );
}

export type ListItemProps = Omit<ComponentProps<"li">, "onChange"> & {
  selected?: boolean;
  /** Makes the whole row toggle selection through a leading checkbox named by `selectLabel`. */
  onSelectedChange?: (selected: boolean) => void;
  selectLabel?: string;
};

const interactive = "button, a, input, select, textarea, label, [role=button], [role=checkbox]";

export function ListItem({ selected = false, onSelectedChange, selectLabel, className, children, onClick, ref, ...props }: ListItemProps) {
  const row = useContext(RowContext);
  const reveal = useReveal({ show: row?.show ?? true, appear: row?.appear, onHidden: row?.onHidden, ref: ref as Ref<HTMLElement> });

  useLayoutEffect(() => {
    if (row) row.claimed.current = true;
  }, [row]);

  if (!reveal.present) return null;
  return (
    <li
      data-slot="list-item"
      data-selected={selected ? "true" : undefined}
      className={cn(
        "flex items-center gap-3 px-4 py-3 text-sm last:border-b last:border-transparent",
        onSelectedChange && "cursor-pointer hover:bg-accent/50 motion-safe:transition-colors motion-safe:duration-reveal-fade motion-safe:ease-flow",
        selected && "bg-primary/5 shadow-[inset_2px_0_0_var(--primary)]",
        className,
      )}
      onClick={(event) => {
        onClick?.(event);
        if (onSelectedChange && !event.defaultPrevented && !(event.target as Element).closest(interactive)) onSelectedChange(!selected);
      }}
      {...props}
      {...reveal.props}
    >
      {onSelectedChange ? (
        <ListItemLeading>
          <Checkbox
            aria-label={selectLabel ?? "Select"}
            checked={selected}
            onCheckedChange={(next) => onSelectedChange(next === true)}
          />
        </ListItemLeading>
      ) : null}
      {children}
    </li>
  );
}

export function ListItemLeading({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="list-item-leading" className={cn("flex shrink-0 items-center", className)} {...props} />;
}

export function ListItemBody({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="list-item-body" className={cn("grid min-w-0 flex-1 gap-0.5 [&>:not(:first-child)]:text-muted-foreground", className)} {...props} />;
}

export function ListItemTrailing({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="list-item-trailing" className={cn("flex shrink-0 items-center gap-2", className)} {...props} />;
}
