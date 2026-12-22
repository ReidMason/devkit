import { Slot } from "@radix-ui/react-slot";
import type { ComponentProps } from "react";
import { cn } from "./cn";
import { focusRing } from "./focus-ring";
import { useSlidingIndicator } from "./sliding-indicator";

export type NavItemProps = ComponentProps<"a"> & { asChild?: boolean; active?: boolean };

export function NavItem({ asChild = false, active = false, className, ...props }: NavItemProps) {
  const Comp = asChild ? Slot : "a";
  return (
    <Comp
      data-slot="nav-item"
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative z-10 inline-flex h-10 shrink-0 items-center gap-2 rounded-md px-3 text-sm font-medium whitespace-nowrap text-muted-foreground hover:bg-accent hover:text-accent-foreground aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground in-data-[slot=sidebar-nav]:aria-[current=page]:not-hover:bg-transparent motion-safe:transition-colors md:w-full",
        focusRing,
        className,
      )}
      {...props}
    />
  );
}

export function Sidebar({ className, ...props }: ComponentProps<"aside">) {
  return (
    <aside
      data-slot="sidebar"
      className={cn(
        "flex flex-row flex-wrap items-center gap-x-4 gap-y-2 border-b border-border bg-background px-4 py-2 md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 md:flex-col md:flex-nowrap md:items-stretch md:gap-4 md:overflow-y-auto md:border-r md:border-b-0 md:p-4",
        className,
      )}
      {...props}
    />
  );
}

export function SidebarBrand({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-brand"
      className={cn("flex items-center gap-2 text-base font-medium md:px-3 md:py-2", className)}
      {...props}
    />
  );
}

export function SidebarNav({ className, children, ref, ...props }: ComponentProps<"nav">) {
  const navRef = useSlidingIndicator<HTMLElement>('[aria-current="page"]');
  return (
    <nav
      data-slot="sidebar-nav"
      ref={(node) => {
        navRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      className={cn("group/slider relative flex min-w-0 flex-1 flex-row items-center gap-1 overflow-x-auto md:flex-col md:items-stretch md:overflow-visible", className)}
      {...props}
    >
      <span
        aria-hidden
        data-slot="sidebar-indicator"
        className="pointer-events-none absolute top-0 left-0 h-(--indicator-h) w-(--indicator-w) translate-x-(--indicator-x) translate-y-(--indicator-y) rounded-md bg-accent group-data-[ready]/slider:motion-safe:transition-[translate,width,height] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.25,1,0.5,1)]"
      />
      {children}
    </nav>
  );
}

export function SidebarFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      className={cn("flex items-center gap-2 md:mt-auto md:flex-col md:items-stretch md:border-t md:border-border md:pt-4", className)}
      {...props}
    />
  );
}
