import { useCallback, useLayoutEffect, useRef, useState, type ComponentProps, type Ref, type RefCallback } from "react";

const closed = {
  height: "0px",
  paddingTop: "0px",
  paddingBottom: "0px",
  borderTopWidth: "0px",
  borderBottomWidth: "0px",
  opacity: "0",
};

type Shape = typeof closed;

function shapeOf(node: HTMLElement): Shape {
  const style = getComputedStyle(node);
  return {
    height: style.height,
    paddingTop: style.paddingTop,
    paddingBottom: style.paddingBottom,
    borderTopWidth: style.borderTopWidth,
    borderBottomWidth: style.borderBottomWidth,
    opacity: style.opacity,
  };
}

function motionTokens(node: HTMLElement) {
  const style = getComputedStyle(node);
  const milliseconds = (name: string) => {
    const value = style.getPropertyValue(`--transition-duration-${name}`).trim();
    return (parseFloat(value) || 0) * (value.endsWith("ms") ? 1 : 1000);
  };
  return {
    size: milliseconds("reveal"),
    fade: milliseconds("reveal-fade"),
    easing: style.getPropertyValue("--ease-flow").trim() || "ease",
  };
}

function canAnimate(node: HTMLElement) {
  return typeof node.animate === "function" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function animateShape(node: HTMLElement, from: Shape, to: Shape): Animation[] {
  const { size, fade, easing } = motionTokens(node);
  const { opacity: fromOpacity, ...fromSize } = from;
  const { opacity: toOpacity, ...toSize } = to;
  const minHeight = "0px";
  return [
    node.animate([{ ...fromSize, minHeight }, { ...toSize, minHeight }], { duration: size, easing, fill: "forwards" }),
    node.animate([{ opacity: fromOpacity }, { opacity: toOpacity }], { duration: fade, easing, fill: "forwards" }),
  ];
}

export type UseRevealOptions = {
  show: boolean;
  /** Opens on mount instead of starting open. */
  appear?: boolean;
  onHidden?: () => void;
  ref?: Ref<HTMLElement>;
};

type RevealState = {
  present: boolean;
  props: { ref: RefCallback<HTMLElement>; inert?: boolean; "aria-hidden"?: boolean };
};

/** Opens and closes one element, which stays `present` but inert until it has closed. */
export function useReveal({ show, appear = false, onHidden, ref }: UseRevealOptions): RevealState {
  const [present, setPresent] = useState(show);
  const node = useRef<HTMLElement | null>(null);
  const shown = useRef(show && !appear);
  const running = useRef<Animation[]>([]);

  if (show && !present) setPresent(true);

  useLayoutEffect(() => {
    if (shown.current === show) return;
    shown.current = show;
    const el = node.current;
    const interrupted = running.current.length > 0;

    const settle = () => {
      if (show) {
        for (const animation of running.current) animation.cancel();
        el?.style.removeProperty("overflow");
      } else {
        setPresent(false);
        onHidden?.();
      }
      running.current = [];
    };

    if (!el || !canAnimate(el)) {
      settle();
      return;
    }

    const from = show && !interrupted ? closed : shapeOf(el);
    for (const animation of running.current) animation.cancel();
    const to = show ? shapeOf(el) : closed;
    el.style.overflow = "hidden";
    const animations = animateShape(el, from, to);
    running.current = animations;
    void Promise.all(animations.map((animation) => animation.finished)).then(
      () => running.current === animations && settle(),
      () => {},
    );
  }, [show, onHidden]);

  const attach: RefCallback<HTMLElement> = useCallback(
    (el: HTMLElement | null) => {
      node.current = el;
      if (typeof ref === "function") return ref(el);
      if (ref) ref.current = el;
    },
    [ref],
  );

  return { present, props: { ref: attach, ...(show ? {} : { inert: true, "aria-hidden": true }) } };
}

export type RevealProps = ComponentProps<"div"> & {
  show: boolean;
  onHidden?: () => void;
  /** Keeps closed content in the document, hidden. */
  keepMounted?: boolean;
};

export function Reveal({ show, onHidden, keepMounted = false, ref, ...props }: RevealProps) {
  const reveal = useReveal({ show, onHidden, ref: ref as Ref<HTMLElement> });
  if (!reveal.present && !keepMounted) return null;
  return <div {...props} {...reveal.props} hidden={!reveal.present} />;
}
