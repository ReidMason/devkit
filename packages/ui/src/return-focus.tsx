import { useLayoutEffect, useRef, useState, type ComponentProps, type RefObject } from "react";
import type { Content } from "@radix-ui/react-dialog";

function menuTrigger(menu: Element): Element | undefined {
  const labelledBy = document.getElementById(menu.getAttribute("aria-labelledby") ?? "");
  const controls = document.querySelector(`[aria-controls="${CSS.escape(menu.id)}"]`);
  return [labelledBy, controls].find((element) => element && !menu.contains(element)) ?? undefined;
}

// A menu item is gone by the time focus returns, so its menu's trigger stands in for it.
function findOpener(from: Element | null): Element | null {
  const menu = from?.closest("[role=menu]");
  const trigger = menu && menuTrigger(menu);
  return trigger ? findOpener(trigger) : from;
}

function RememberOpener({ openerRef }: { openerRef: RefObject<Element | null> }) {
  const [opener] = useState(() => findOpener(document.activeElement));
  useLayoutEffect(() => {
    openerRef.current = opener;
  }, [opener, openerRef]);
  return null;
}

// Radix only returns focus to its own Trigger, so a dialog opened from state would drop it.
export function useReturnFocus(onCloseAutoFocus: ComponentProps<typeof Content>["onCloseAutoFocus"]) {
  const openerRef = useRef<Element | null>(null);
  return {
    rememberOpener: <RememberOpener openerRef={openerRef} />,
    onCloseAutoFocus: (event: Event) => {
      onCloseAutoFocus?.(event);
      const focused = document.activeElement;
      const movedElsewhere = focused && focused !== document.body && !(event.target as Element).contains(focused);
      if (!event.defaultPrevented && !movedElsewhere && openerRef.current instanceof HTMLElement) openerRef.current.focus();
    },
  };
}
