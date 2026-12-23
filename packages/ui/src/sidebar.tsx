import { Slot } from "@radix-ui/react-slot";
import type { ComponentProps } from "react";
import { cn } from "./cn";
import { focusRing } from "./focus-ring";
import { mergeRefs } from "./merge-refs";
import { prefersReducedMotion } from "./reduced-motion";
import { SlidingIndicator, useSlidingIndicator } from "./sliding-indicator";

export type NavItemProps = ComponentProps<"a"> & { asChild?: boolean; active?: boolean };

export function NavItem({ asChild = false, active = false, className, ...props }: NavItemProps) {
  const Comp = asChild ? Slot : "a";
  return (
    <Comp
      data-slot="nav-item"
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative z-10 inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-medium whitespace-nowrap text-muted-foreground not-aria-[current=page]:hover:bg-accent not-aria-[current=page]:hover:text-accent-foreground aria-[current=page]:text-primary-foreground aria-[current=page]:not-in-data-[slot=sidebar-nav]:bg-primary motion-safe:transition-colors motion-safe:duration-stretch-lead motion-safe:ease-flow md:w-full",
        focusRing,
        "focus-visible:ring-offset-card",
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
        "flex flex-row flex-wrap items-center gap-x-4 gap-y-2 bg-card px-4 py-2 text-card-foreground shadow-lift md:sticky md:top-3 md:m-3 md:h-[calc(100dvh-1.5rem)] md:w-60 md:shrink-0 md:flex-col md:flex-nowrap md:items-stretch md:gap-4 md:overflow-y-auto md:rounded-4xl md:p-4",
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
      className={cn("flex items-center gap-2 text-lg font-semibold tracking-tight md:px-4 md:py-2", className)}
      {...props}
    />
  );
}

// Scrolls only the nav, because scrollIntoView would also move the page.
function bringIntoView(item: HTMLElement, changed: boolean) {
  const nav = item.closest<HTMLElement>("[data-slot=sidebar-nav]");
  if (!nav || nav.scrollWidth <= nav.clientWidth) return;
  const fadeWidth = parseFloat(getComputedStyle(nav).getPropertyValue("--edge-fade-width")) || 0;
  const start = item.offsetLeft - nav.scrollLeft;
  if (start >= fadeWidth && start + item.offsetWidth <= nav.clientWidth - fadeWidth) return;
  const smooth = changed && !prefersReducedMotion();
  nav.scrollTo({
    left: item.offsetLeft - (nav.clientWidth - item.offsetWidth) / 2,
    behavior: smooth ? "smooth" : "instant",
  });
}

export function SidebarNav({ className, children, ref, ...props }: ComponentProps<"nav">) {
  const navRef = useSlidingIndicator<HTMLElement>('[aria-current="page"]', bringIntoView);
  return (
    <nav
      data-slot="sidebar-nav"
      ref={mergeRefs(navRef, ref)}
      className={cn("group/slider relative flex min-w-0 flex-1 flex-row items-center gap-1 max-md:-m-1 max-md:scroll-fade-x max-md:p-1 md:flex-col md:items-stretch", className)}
      {...props}
    >
      <SlidingIndicator />
      {children}
    </nav>
  );
}

export function SidebarFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      className={cn("flex items-center gap-2 md:mt-auto md:flex-col md:items-stretch", className)}
      {...props}
    />
  );
}
