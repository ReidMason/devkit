import { type ComponentProps, type ReactNode, useCallback, useMemo, useState } from "react";
import { Button } from "./button";
import { Checkbox, type CheckboxProps } from "./checkbox";
import { cn } from "./cn";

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

export type BulkActionBarProps = Omit<ComponentProps<"div">, "children"> & {
  count: number;
  onClear?: () => void;
  children?: ReactNode;
};

export function BulkActionBar({ count, onClear, className, children, "aria-label": ariaLabel = "Bulk actions", ...props }: BulkActionBarProps) {
  if (count === 0) return null;
  return (
    <div
      role="region"
      aria-label={ariaLabel}
      data-slot="bulk-action-bar"
      className={cn("flex items-center gap-3 rounded-lg border border-border bg-muted px-4 py-2 text-sm text-foreground", className)}
      {...props}
    >
      <span role="status" className="font-medium tabular-nums">
        {count} selected
      </span>
      <div className="ml-auto flex items-center gap-2">
        {children}
        {onClear ? (
          <Button size="sm" variant="ghost" onClick={onClear}>
            Clear selection
          </Button>
        ) : null}
      </div>
    </div>
  );
}
