import { type ComponentProps, type ReactNode, useCallback, useId, useMemo, useState } from "react";
import { Button } from "./button";
import { Checkbox, type CheckboxProps } from "./checkbox";
import { cn } from "./cn";
import { useReveal } from "./reveal";

export type BulkSelection<Id extends string | number = string> = {
  selected: ReadonlySet<Id>;
  count: number;
  total: number;
  allSelected: boolean;
  someSelected: boolean;
  isSelected: (id: Id) => boolean;
  toggle: (id: Id) => void;
  toggleAll: () => void;
  clear: () => void;
};

/** Tracks which of `ids` are selected; selections for ids that disappear are dropped. */
export function useBulkSelection<Id extends string | number = string>(ids: readonly Id[]): BulkSelection<Id> {
  const [picked, setPicked] = useState<ReadonlySet<Id>>(new Set());
  const selected = useMemo(() => new Set(ids.filter((id) => picked.has(id))), [ids, picked]);
  const total = ids.length;
  const count = selected.size;
  const allSelected = total > 0 && count === total;

  const toggle = useCallback(
    (id: Id) =>
      setPicked((prev) => {
        const next = new Set(prev);
        if (!next.delete(id)) next.add(id);
        return next;
      }),
    [],
  );
  const toggleAll = useCallback(() => setPicked(allSelected ? new Set() : new Set(ids)), [allSelected, ids]);
  const clear = useCallback(() => setPicked(new Set()), []);
  const isSelected = useCallback((id: Id) => selected.has(id), [selected]);

  return { selected, count, total, allSelected, someSelected: count > 0 && !allSelected, isSelected, toggle, toggleAll, clear };
}

export type SelectAllCheckboxProps = Omit<CheckboxProps, "checked" | "onCheckedChange" | "defaultChecked"> & {
  selection: Pick<BulkSelection, "allSelected" | "someSelected" | "toggleAll" | "total">;
};

export function SelectAllCheckbox({ selection, disabled, "aria-label": ariaLabel = "Select all", ...props }: SelectAllCheckboxProps) {
  return (
    <Checkbox
      {...props}
      aria-label={ariaLabel}
      disabled={disabled ?? selection.total === 0}
      checked={selection.someSelected ? "indeterminate" : selection.allSelected}
      onCheckedChange={selection.toggleAll}
    />
  );
}

export type BulkHeaderProps = Omit<ComponentProps<"div">, "children"> & {
  selection: BulkSelection;
  children?: ReactNode;
};

/** Select-all row that swaps in place to "n selected" plus actions, so nothing shifts. */
export function BulkHeader({ selection, className, children, "aria-label": ariaLabel = "Bulk actions", ...props }: BulkHeaderProps) {
  const id = useId();
  const { count } = selection;
  const actions = useReveal({ show: count > 0, fadeOnly: true });
  return (
    <div
      role="region"
      aria-label={ariaLabel}
      data-slot="bulk-header"
      className={cn("flex h-12 items-center gap-3 px-4 text-sm text-foreground", className)}
      {...props}
    >
      <SelectAllCheckbox id={id} selection={selection} />
      <label htmlFor={id} className="cursor-pointer font-medium tabular-nums">
        <span role="status">{count > 0 ? `${count} selected` : "Select all"}</span>
      </label>
      {actions.present ? (
        <div {...actions.props} className="ml-auto flex items-center gap-2">
          {children}
          <Button size="sm" variant="ghost" onClick={selection.clear}>
            Clear selection
          </Button>
        </div>
      ) : null}
    </div>
  );
}
