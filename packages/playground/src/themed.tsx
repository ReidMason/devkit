import type { ReactNode } from "react";

export function Themed({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className="grid gap-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="grid gap-4 lg:grid-cols-2">
        {[false, true].map((dark) => (
          <div key={String(dark)} className={`${dark ? "dark" : ""} ${className ?? ""} min-w-0 rounded-lg border border-border bg-background p-4 text-foreground sm:p-6`}>
            <p className="mb-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{dark ? "Dark" : "Light"}</p>
            {children}
          </div>
        ))}
      </div>
    </section>
  );
}
