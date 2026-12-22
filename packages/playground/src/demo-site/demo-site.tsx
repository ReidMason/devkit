import {
  Avatar,
  BreadcrumbLink,
  BreadcrumbPage,
  Breadcrumbs,
  NavItem,
  PageHeader,
  Sidebar,
  SidebarBrand,
  SidebarFooter,
  SidebarNav,
  TooltipProvider,
} from "@reidmason/ui";
import { defaultRoute, routeHash, routes } from "./routes";
import { ThemeControls } from "./theme-controls";
import { useHashRoute } from "./use-hash-route";

export function DemoSite() {
  const page = useHashRoute();
  const Page = page.component;

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background text-foreground md:flex">
        <Sidebar>
          <SidebarBrand>Deckhand</SidebarBrand>
          <SidebarNav aria-label="Main">
            {routes.map((route) => (
              <NavItem
                key={route.path}
                href={routeHash(route.path)}
                active={route.path === page.path}
              >
                {route.title}
              </NavItem>
            ))}
          </SidebarNav>
          <SidebarFooter>
            <Avatar name="Ada Lovelace" size="sm" />
          </SidebarFooter>
        </Sidebar>
        <main className="grid min-w-0 flex-1 grid-cols-1 content-start gap-6 p-4 sm:p-8">
          <div className="flex justify-end">
            <ThemeControls />
          </div>
          <PageHeader
            breadcrumbs={
              <Breadcrumbs>
                <BreadcrumbLink href={routeHash(defaultRoute)}>
                  Deckhand
                </BreadcrumbLink>
                <BreadcrumbPage>{page.title}</BreadcrumbPage>
              </Breadcrumbs>
            }
            title={page.title}
            description={page.description}
          />
          <Page />
        </main>
      </div>
    </TooltipProvider>
  );
}
