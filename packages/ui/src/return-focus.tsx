import { useLayoutEffect, useRef, useState, type ComponentProps, type RefObject } from "react";
import type { Content } from "@radix-ui/react-dialog";

function RememberOpener({ openerRef }: { openerRef: RefObject<Element | null> }) {
  const [opener] = useState(() => document.activeElement);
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
      if (!event.defaultPrevented && openerRef.current instanceof HTMLElement) openerRef.current.focus();
    },
  };
}
