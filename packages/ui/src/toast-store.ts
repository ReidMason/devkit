import type { ReactNode } from "react";

export type ToastVariant = "default" | "success" | "error" | "info" | "warning";

export type ToastAction = { label: string; onClick: () => void };

export type ToastOptions = {
  id?: string;
  description?: ReactNode;
  action?: ToastAction;
  duration?: number;
};

export type ToastRecord = ToastOptions & {
  id: string;
  variant: ToastVariant | "loading";
  title: ReactNode;
  open: boolean;
};

const EXIT_MS = 350;

let records: ToastRecord[] = [];
let counter = 0;
const listeners = new Set<() => void>();

function emit(next: ToastRecord[]) {
  records = next;
  listeners.forEach((listener) => listener());
}

export const toastStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot: () => records,
  upsert(variant: ToastRecord["variant"], title: ReactNode, options: ToastOptions = {}) {
    const id = options.id ?? `toast-${++counter}`;
    const next: ToastRecord = { ...options, id, variant, title, open: true };
    emit(records.some((record) => record.id === id) ? records.map((record) => (record.id === id ? next : record)) : [...records, next]);
    return id;
  },
  dismiss(id?: string) {
    const closing = records.filter((record) => record.open && (id === undefined || record.id === id)).map((record) => record.id);
    if (closing.length === 0) return;
    emit(records.map((record) => (closing.includes(record.id) ? { ...record, open: false } : record)));
    setTimeout(() => emit(records.filter((record) => record.open || !closing.includes(record.id))), EXIT_MS);
  },
  reset() {
    emit([]);
  },
};
