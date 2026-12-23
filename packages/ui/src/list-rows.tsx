import { Children, createContext, Fragment, isValidElement, useCallback, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";

type Row = { key: string; element: ReactNode; show: boolean; appear: boolean };

type RowContextValue = {
  show: boolean;
  appear: boolean;
  onHidden: () => void;
  claimExit: () => void;
};

export const RowContext = createContext<RowContextValue | null>(null);

type Child = Pick<Row, "key" | "element">;

function flatten(children: ReactNode, prefix = ""): Child[] {
  return Children.toArray(children).flatMap((element, index) => {
    const key = `${prefix}${isValidElement(element) && element.key !== null ? element.key : `index-${index}`}`;
    if (isValidElement<{ children?: ReactNode }>(element) && element.type === Fragment) return flatten(element.props.children, `${key}/`);
    return { key, element };
  });
}

function reconcile(previous: Row[], children: ReactNode, appear: boolean): Row[] {
  const known = new Map(previous.map((row) => [row.key, row]));
  const rows = flatten(children).map(({ key, element }): Row => ({ key, element, show: true, appear: known.get(key)?.appear ?? appear }));
  const current = new Set(rows.map((row) => row.key));
  previous.forEach((row, index) => {
    if (current.has(row.key)) return;
    const before = previous[index - 1]?.key;
    const position = rows.findIndex(({ key }) => key === before) + 1;
    rows.splice(position, 0, { ...row, show: false });
  });
  return rows;
}

// An emptied list with a fallback closes as one, so its rows stay as they were.
export function useListRows(children: ReactNode, hasFallback: boolean) {
  const isEmpty = flatten(children).length === 0;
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
  const exitClaimed = useRef(false);
  const onHidden = useCallback(() => onRemove(key), [onRemove, key]);
  const claimExit = useCallback(() => {
    exitClaimed.current = true;
  }, []);
  const context = useMemo(() => ({ show, appear, onHidden, claimExit }), [show, appear, onHidden, claimExit]);

  useLayoutEffect(() => {
    if (!show && !exitClaimed.current) onHidden();
  }, [show, onHidden]);

  return <RowContext value={context}>{element}</RowContext>;
}
