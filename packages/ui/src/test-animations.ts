import { act } from "@testing-library/react";
import { onTestFinished } from "vitest";

// jsdom has no Web Animations, so motion that should be running is held here until the test finishes it.
export function holdAnimations() {
  const waiting: (() => void)[] = [];
  const animate = () => {
    let finish = () => {};
    const finished = new Promise<void>((resolve) => (finish = resolve));
    waiting.push(finish);
    return { finished, cancel: () => {} };
  };
  Object.defineProperty(HTMLElement.prototype, "animate", { configurable: true, value: animate });
  onTestFinished(() => {
    Reflect.deleteProperty(HTMLElement.prototype, "animate");
  });
  return () => act(async () => waiting.splice(0).forEach((finish) => finish()));
}
