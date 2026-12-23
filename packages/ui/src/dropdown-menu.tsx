import * as MenuPrimitive from "@radix-ui/react-dropdown-menu";
import type { ComponentProps } from "react";
import { cn } from "./cn";
import { menuItem, overlayMotion, overlaySurface } from "./overlay";

export const DropdownMenu = MenuPrimitive.Root;
export const DropdownMenuTrigger = MenuPrimitive.Trigger;
export const DropdownMenuGroup = MenuPrimitive.Group;
export const DropdownMenuRadioGroup = MenuPrimitive.RadioGroup;
export const DropdownMenuSub = MenuPrimitive.Sub;

const itemTone = {
  default: "",
  destructive:
    "text-destructive data-[highlighted]:bg-[color-mix(in_oklab,var(--destructive)_14%,var(--popover))] data-[highlighted]:text-[color-mix(in_oklab,var(--destructive)_55%,var(--foreground))]",
} as const;

const itemLayout = "min-h-9 pr-2 pl-8";

function Svg({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      className={cn("size-4 shrink-0", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

const indicator = "absolute left-2 inline-flex size-4 items-center justify-center";

export type DropdownMenuContentProps = ComponentProps<typeof MenuPrimitive.Content> & {
  container?: HTMLElement | null;
};

export function DropdownMenuContent({
  className,
  sideOffset = 6,
  collisionPadding = 8,
  container,
  ...props
}: DropdownMenuContentProps) {
  return (
    <MenuPrimitive.Portal container={container}>
      <MenuPrimitive.Content
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        {...props}
        className={cn(
          overlaySurface,
          overlayMotion,
          "max-h-(--radix-dropdown-menu-content-available-height) min-w-44 origin-(--radix-dropdown-menu-content-transform-origin) overflow-y-auto p-1",
          className,
        )}
      />
    </MenuPrimitive.Portal>
  );
}

export type DropdownMenuItemProps = ComponentProps<typeof MenuPrimitive.Item> & {
  tone?: keyof typeof itemTone;
  inset?: boolean;
};

export function DropdownMenuItem({ tone = "default", inset = false, className, ...props }: DropdownMenuItemProps) {
  return (
    <MenuPrimitive.Item
      {...props}
      className={cn(menuItem, "min-h-9 cursor-pointer", !inset && "pl-2", inset && itemLayout, itemTone[tone], className)}
    />
  );
}

export function DropdownMenuItemIcon({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      aria-hidden
      {...props}
      className={cn("inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-4", className)}
    />
  );
}

export function DropdownMenuShortcut({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      {...props}
      className={cn("ml-auto pl-4 font-mono text-xs text-muted-foreground", className)}
    />
  );
}

export function DropdownMenuCheckboxItem({
  className,
  children,
  ...props
}: ComponentProps<typeof MenuPrimitive.CheckboxItem>) {
  return (
    <MenuPrimitive.CheckboxItem {...props} className={cn(menuItem, itemLayout, "cursor-pointer", className)}>
      <span className={indicator}>
        <MenuPrimitive.ItemIndicator>
          <Svg className="text-primary">
            <path d="M3.5 8.5l3 3 6-6.5" />
          </Svg>
        </MenuPrimitive.ItemIndicator>
      </span>
      {children}
    </MenuPrimitive.CheckboxItem>
  );
}

export function DropdownMenuRadioItem({
  className,
  children,
  ...props
}: ComponentProps<typeof MenuPrimitive.RadioItem>) {
  return (
    <MenuPrimitive.RadioItem {...props} className={cn(menuItem, itemLayout, "cursor-pointer", className)}>
      <span className={indicator}>
        <MenuPrimitive.ItemIndicator>
          <span className="block size-2 rounded-full bg-primary" />
        </MenuPrimitive.ItemIndicator>
      </span>
      {children}
    </MenuPrimitive.RadioItem>
  );
}

export function DropdownMenuLabel({ className, ...props }: ComponentProps<typeof MenuPrimitive.Label>) {
  return (
    <MenuPrimitive.Label
      {...props}
      className={cn("px-2 pt-2 pb-1 text-xs font-medium text-muted-foreground", className)}
    />
  );
}

export function DropdownMenuSeparator({ className, ...props }: ComponentProps<typeof MenuPrimitive.Separator>) {
  return <MenuPrimitive.Separator {...props} className={cn("-mx-1 my-1 h-px bg-border", className)} />;
}

export function DropdownMenuSubTrigger({
  className,
  children,
  ...props
}: ComponentProps<typeof MenuPrimitive.SubTrigger>) {
  return (
    <MenuPrimitive.SubTrigger
      {...props}
      className={cn(menuItem, "min-h-9 cursor-pointer pl-2 data-[state=open]:bg-accent data-[state=open]:text-accent-foreground", className)}
    >
      {children}
      <Svg className="ml-auto -mr-0.5 text-muted-foreground">
        <path d="M6 4l4 4-4 4" />
      </Svg>
    </MenuPrimitive.SubTrigger>
  );
}

export function DropdownMenuSubContent({
  className,
  collisionPadding = 8,
  ...props
}: ComponentProps<typeof MenuPrimitive.SubContent>) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.SubContent
        sideOffset={4}
        collisionPadding={collisionPadding}
        {...props}
        className={cn(
          overlaySurface,
          overlayMotion,
          "max-h-(--radix-dropdown-menu-content-available-height) min-w-40 origin-(--radix-dropdown-menu-content-transform-origin) overflow-y-auto p-1",
          className,
        )}
      />
    </MenuPrimitive.Portal>
  );
}
