import type { ReactNode } from "react";

export function Themed({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className="grid gap-3">
      <h2 className="text-base font-medium">{title}</h2>
      <div className="grid gap-4 lg:grid-cols-2">
        {[false, true].map((dark) => (
          <div key={String(dark)} className={`${dark ? "dark" : ""} ${className ?? ""} min-w-0 rounded-lg border border-border bg-background p-4 text-foreground sm:p-6`}>
            <p className="mb-4 font-mono text-xs text-muted-foreground">{dark ? "dark" : "light"}</p>
            {children}
          </div>
        ))}
      </div>
    </section>
  );
}
