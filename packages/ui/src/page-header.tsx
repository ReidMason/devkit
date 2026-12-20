import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";

export type PageHeaderProps = Omit<ComponentProps<"header">, "title"> & {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  breadcrumbs?: ReactNode;
  divided?: boolean;
};

export function PageHeader({ title, description, actions, breadcrumbs, divided = false, className, ...props }: PageHeaderProps) {
  return (
    <header
      data-slot="page-header"
      className={cn("grid gap-3", divided && "border-b border-border pb-5", className)}
      {...props}
    >
      {breadcrumbs}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="grid min-w-0 flex-1 basis-72 gap-1">
          <h1 className="text-2xl leading-8 font-semibold tracking-tight text-balance break-words">{title}</h1>
          {description && <p className="max-w-prose text-sm leading-5 text-muted-foreground">{description}</p>}
        </div>
        {actions && <div data-slot="page-header-actions" className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
}
