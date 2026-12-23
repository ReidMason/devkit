import { Children, createContext, isValidElement, useCallback, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";

type Row = { key: string; element: ReactNode; show: boolean; appear: boolean };

type RowContextValue = {
  show: boolean;
  appear: boolean;
  onHidden: () => void;
  claimed: RefObject<boolean>;
};

export const RowContext = createContext<RowContextValue | null>(null);

function reconcile(previous: Row[], children: ReactNode, appear: boolean): Row[] {
  const known = new Map(previous.map((row) => [row.key, row]));
  const rows = Children.toArray(children).map((element, index): Row => {
    const key = isValidElement(element) && element.key !== null ? element.key : `index-${index}`;
    return { key, element, show: true, appear: known.get(key)?.appear ?? appear };
  });
  const current = new Set(rows.map((row) => row.key));
  previous.forEach((row, index) => {
    if (current.has(row.key)) return;
    const before = previous[index - 1]?.key;
    const position = rows.findIndex(({ key }) => key === before) + 1;
    rows.splice(position, 0, { ...row, show: false });
  });
  return rows;
}

/** Keeps removed rows in place until they close; an emptied list with a fallback closes as one, rows intact. */
export function useListRows(children: ReactNode, hasFallback: boolean) {
  const isEmpty = Children.toArray(children).length === 0;
  const closesWhole = isEmpty && hasFallback;
  const [state, setState] = useState(() => ({ children, rows: reconcile([], children, false) }));

  let { rows } = state;
  if (state.children !== children) {
    if (!closesWhole) rows = reconcile(rows, children, !hasFallback || rows.length > 0);
    setState({ children, rows });
  }

  const removeRow = useCallback(
    (key: string) => setState((prev) => ({ ...prev, rows: prev.rows.filter((row) => row.show || row.key !== key) })),
    [],
  );
  const removeAll = useCallback(() => setState((prev) => ({ ...prev, rows: [] })), []);

  return {
    closesWhole,
    removeAll,
    rows: rows.map((row) => <ListRow key={row.key} row={row} onRemove={removeRow} />),
  };
}

function ListRow({ row: { key, element, show, appear }, onRemove }: { row: Row; onRemove: (key: string) => void }) {
  const claimed = useRef(false);
  const onHidden = useCallback(() => onRemove(key), [onRemove, key]);
  const context = useMemo(() => ({ show, appear, onHidden, claimed }), [show, appear, onHidden]);

  useLayoutEffect(() => {
    if (!show && !claimed.current) onHidden();
  }, [show, onHidden]);

  return <RowContext value={context}>{element}</RowContext>;
}
