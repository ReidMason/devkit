import { Button, NavItem, Sidebar, SidebarBrand, SidebarFooter, SidebarNav } from "@reidmason/ui";
import { Themed } from "../themed";
export const title = "Sidebar";

function Shell() {
  return (
    <div className="overflow-hidden rounded-md border border-border md:flex md:h-96">
      <Sidebar className="md:static md:h-auto">
        <SidebarBrand>Plex Ani Sync</SidebarBrand>
        <SidebarNav aria-label="Main">
          <NavItem href="#servers" active>
            Servers
          </NavItem>
          <NavItem href="#mappings">Mappings</NavItem>
          <NavItem href="#settings">Settings</NavItem>
        </SidebarNav>
        <SidebarFooter>
          <span className="truncate px-3 text-xs text-muted-foreground">reid@example.com</span>
          <Button variant="ghost" size="sm" className="justify-start px-3">
            Sign out
          </Button>
        </SidebarFooter>
      </Sidebar>
      <div className="flex-1 p-4 text-sm text-muted-foreground">Page content</div>
    </div>
  );
}

export default function SidebarDemo() {
  return (
    <Themed title="Sidebar">
      <Shell />
    </Themed>
  );
}
