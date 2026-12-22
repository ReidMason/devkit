import { EmptyState, Field, Input, SearchInput, StatusDot } from "@reidmason/ui";
import { useState, type ReactNode } from "react";
import { serviceTone, services } from "../demo-site/data";

export function Reveal({ show, children }: { show: boolean; children: ReactNode }) {
  return <div className="proto-reveal" data-hidden={show ? undefined : ""} inert={!show}><div>{children}</div></div>;
}

export function RespondPanel() {
  const [query, setQuery] = useState("");
  const [email, setEmail] = useState("ada@");
  const match = (name: string) => name.includes(query.trim().toLowerCase());
  const invalid = !/^\S+@\S+\.\S+$/.test(email);
  return (
    <>
      <div>
        <Field label="Alert email"><Input value={email} aria-invalid={invalid || undefined} aria-describedby="respond-email" onChange={(e) => setEmail(e.target.value)} /></Field>
        <div id="respond-email" aria-live="polite"><Reveal show={invalid}><p className="pt-1.5 text-sm font-medium text-destructive">Enter a full address, like ada@example.com.</p></Reveal></div>
      </div>
      <div>
        <SearchInput aria-label="Filter services" placeholder="Filter services" value={query} onChange={(e) => setQuery(e.target.value)} />
        <div className="pt-2">
          {services.map((s) => (
            <Reveal key={s.id} show={match(s.name)}>
              <p className="flex items-center gap-3 py-2"><StatusDot variant={serviceTone[s.status]} aria-label={s.status} />{s.name}<span className="ml-auto text-muted-foreground">{s.status}</span></p>
            </Reveal>
          ))}
          <Reveal show={!services.some((s) => match(s.name))}><EmptyState title="No services match" description="Try a shorter name." /></Reveal>
        </div>
      </div>
    </>
  );
}
